import { SupabaseClient } from '@supabase/supabase-js';
import { BIOGRAPHY_SECTIONS, getEmptyContent, type BiographyContent } from '@/lib/editor-constants';
import { composeSingleDocument } from '@/lib/editor/single-document';
import { storedToArchiveMarkdown } from '@/lib/archive-markdown';
import type { ToolDefinition } from '@/lib/agents/infomaniak-client';
import {
  countDraftWords,
  isValidDraftSectionKey,
  MAX_DRAFT_WORDS,
  replacePassageExists,
} from '@/lib/echo/apply-draft';

/** Caratteri per lettura: un foglio lungo si legge a parti, tutte raggiungibili con `offset` o `find`. */
const READ_PART_CHARS = 24_000;

export const ECHO_TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'read_section',
      description:
        'Read the biography document the author is editing, with its chapters and word count. ' +
        'A long document comes in parts: when nextOffset is not null there is more text, read it by passing nextOffset as offset. ' +
        'To go straight to a chapter pass its offset; to look for a name or a phrase pass it in find.',
      parameters: {
        type: 'object',
        properties: {
          offset: { type: 'integer', description: 'Character position to start from. Omit for the beginning.' },
          find: {
            type: 'string',
            description:
              'A name or a few exact words. Reading starts at the paragraph of the first match after offset.',
          },
        },
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'propose_draft',
      description:
        'Change the biography document the author is looking at. ' +
        'To add new prose, set only draftText. ' +
        'To replace a passage, set replaceText to the exact current words and draftText to the new words. ' +
        'To add new text BEFORE or AFTER a passage already in the document, set insertBefore or insertAfter to a short exact passage from the paragraph next to which it goes, and draftText to the new text only. Never repeat the existing text in draftText. ' +
        'To change every occurrence, including a punctuation mark such as a long dash — or –, set replaceAll true. ' +
        'If replaceText is omitted, the text is added at the end. Never do that when the author asked to change existing text. ' +
        'replaceText must be ONE continuous passage copied exactly from the document, as short as possible (the sentence, or the few words around the change); ' +
        'never join pieces from different places or paragraphs. To delete words, replace the short passage that contains them with the same passage without them. ' +
        'If the passage is not found, nothing is proposed and you get an error: read the document again and retry with a shorter exact passage. ' +
        'Do not tell them to open the editor.',
      parameters: {
        type: 'object',
        properties: {
          sectionKey: {
            type: 'string',
            description: 'Always "freeflow". The biography is one document.',
          },
          draftText: {
            type: 'string',
            description: 'The new wording, or the text to add. For a long dash becoming a comma, this is ", ".',
          },
          replaceText: {
            type: 'string',
            description:
              'The exact current passage to replace, copied letter for letter from the document: one continuous piece, never pieces joined from different places. Short is better. Can be one character, such as —.',
          },
          replaceAll: {
            type: 'boolean',
            description: 'True to replace every occurrence of replaceText, not only the first.',
          },
          insertBefore: {
            type: 'string',
            description:
              'Short exact passage copied from the document. The new text goes as its own paragraph right before the paragraph that contains this passage. Do not combine with replaceText.',
          },
          insertAfter: {
            type: 'string',
            description:
              'Short exact passage copied from the document. The new text goes as its own paragraph right after the paragraph that contains this passage. Do not combine with replaceText.',
          },
        },
        required: ['sectionKey', 'draftText'],
      },
    },
  },
];

export type EchoToolContext = {
  serviceClient: SupabaseClient;
  userId: string;
  biographyId: string;
};

/** Una proposta di testo: la scheda la mostra l'app, e il foglio cambia solo quando l'autore la accetta. */
export type EchoToolResultEvent = {
  tool: string;
  sectionKey?: string;
  draftText?: string;
  replaceText?: string;
  replaceAll?: boolean;
  insertBefore?: string;
  insertAfter?: string;
  preview?: boolean;
  wordCount?: number;
};

async function loadDocument({ serviceClient, biographyId }: EchoToolContext): Promise<string> {
  const { data, error } = await serviceClient
    .from('biographies')
    .select('content, content_freeflow')
    .eq('id', biographyId)
    .maybeSingle();
  if (error || !data) throw error ?? new Error('biography not found');
  const row = data as { content: BiographyContent | null; content_freeflow: string | null };
  const content = { ...getEmptyContent(), ...(row.content ?? {}) };
  const titleOf = (key: string) => BIOGRAPHY_SECTIONS.find((s) => s.key === key)?.title ?? key;
  return storedToArchiveMarkdown(composeSingleDocument(content, row.content_freeflow, titleOf));
}

/** Una parte del foglio, da `offset` o dal paragrafo che contiene `find`, chiusa a fine riga. */
export function readDocumentPart(full: string, args: { offset?: unknown; find?: unknown }) {
  const chapters = Array.from(full.matchAll(/^#[ \t]+(.+)$/gm), (m) => ({ title: m[1].trim(), offset: m.index }));
  const about = { chapters, totalCharacters: full.length, wordCount: countDraftWords(full) };

  let start = Math.min(Math.max(Math.trunc(Number(args.offset) || 0), 0), full.length);
  const find = typeof args.find === 'string' ? args.find.trim() : '';
  if (find) {
    const at = full.toLowerCase().indexOf(find.toLowerCase(), start);
    if (at === -1) return { found: false, ...about };
    start = full.lastIndexOf('\n', at) + 1;
  }

  let end = Math.min(start + READ_PART_CHARS, full.length);
  if (end < full.length) {
    const lineEnd = full.lastIndexOf('\n', end);
    if (lineEnd > start + READ_PART_CHARS / 2) end = lineEnd + 1;
  }
  return { text: full.slice(start, end), offset: start, nextOffset: end < full.length ? end : null, ...about };
}

export async function executeEchoTool(
  name: string,
  argsJson: string,
  ctx: EchoToolContext
): Promise<{ content: string; event?: EchoToolResultEvent }> {
  let args: Record<string, unknown>;
  try {
    args = JSON.parse(argsJson || '{}') ?? {};
  } catch {
    return { content: JSON.stringify({ error: 'Invalid JSON arguments' }) };
  }
  const { serviceClient, userId, biographyId } = ctx;

  switch (name) {
    case 'read_section': {
      try {
        return { content: JSON.stringify(readDocumentPart(await loadDocument(ctx), args)) };
      } catch (err) {
        console.warn('[agents] read_section failed:', err);
        return { content: JSON.stringify({ error: 'The document cannot be read right now.' }) };
      }
    }

    case 'propose_draft': {
      const sectionKey = String(args.sectionKey ?? '');
      const replaceText = typeof args.replaceText === 'string' ? args.replaceText : '';
      const replaceAll = args.replaceAll === true;
      const insertBefore = typeof args.insertBefore === 'string' && args.insertBefore.trim() ? args.insertBefore : '';
      const insertAfter = typeof args.insertAfter === 'string' && args.insertAfter.trim() ? args.insertAfter : '';
      const anchor = insertBefore ? { insertBefore } : insertAfter ? { insertAfter } : {};
      const rawDraft = typeof args.draftText === 'string' ? args.draftText : '';
      const draftText = replaceText.trim() ? rawDraft : rawDraft.trim();
      if (!isValidDraftSectionKey(sectionKey)) {
        return { content: JSON.stringify({ error: 'Invalid sectionKey' }) };
      }
      if (!draftText.trim()) {
        return { content: JSON.stringify({ error: 'draftText is required' }) };
      }
      if ((insertBefore || insertAfter) && replaceText.trim()) {
        return {
          content: JSON.stringify({
            error: 'Use either replaceText (to change words) or insertBefore/insertAfter (to add a paragraph next to a passage), not both.',
          }),
        };
      }
      if (replaceAll && !replaceText.trim()) {
        return { content: JSON.stringify({ error: 'replaceText is required when replaceAll is true' }) };
      }
      const words = countDraftWords(draftText);
      if (words > MAX_DRAFT_WORDS) {
        return {
          content: JSON.stringify({
            error: `Draft exceeds ${MAX_DRAFT_WORDS} words (${words} provided)`,
          }),
        };
      }

      // Una scheda «Sostituisci» ha senso solo se il pezzo esiste davvero nel testo salvato.
      // Se manca, l'errore torna al modello (che può rileggere il documento e riprovare) e
      // l'autore non vede una scheda che poi non funziona.
      if (replaceText.trim()) {
        const found = await replacePassageExists(serviceClient, userId, biographyId, sectionKey, draftText, {
          replaceText,
          ...(replaceAll ? { replaceAll: true } : {}),
        });
        if (found === false) {
          return {
            content: JSON.stringify({
              error:
                'replaceText was not found in the document, so nothing was proposed. ' +
                'It must be ONE continuous passage copied exactly from the document, never pieces joined from different places or paragraphs. ' +
                'Call read_section to find it, copy a short exact passage (the sentence, or the few words around the change) and call propose_draft again. ' +
                'To delete words, replace the short passage that contains them with the same passage without them. ' +
                'If you still cannot find it, tell the author plainly that you could not make the change.',
            }),
          };
        }
      }
      if ((insertBefore || insertAfter) && !replaceText.trim()) {
        const found = await replacePassageExists(serviceClient, userId, biographyId, sectionKey, draftText, anchor);
        if (found === false) {
          return {
            content: JSON.stringify({
              error:
                'The passage in insertBefore/insertAfter was not found in the document, so nothing was proposed. ' +
                'Call read_section to find it, copy a short exact passage from the paragraph next to which the text goes, and call propose_draft again. ' +
                'If you still cannot find it, tell the author plainly that you could not place the text.',
            }),
          };
        }
      }
      return {
        content: JSON.stringify({
          ok: true,
          preview: true,
          sectionKey,
          draftText,
          ...(replaceText.trim() ? { replaceText } : {}),
          ...anchor,
          ...(replaceAll ? { replaceAll: true } : {}),
          wordCount: words,
        }),
        event: {
          tool: 'propose_draft',
          sectionKey,
          draftText,
          ...anchor,
          ...(replaceText.trim() ? { replaceText } : {}),
          ...(replaceAll ? { replaceAll: true } : {}),
          preview: true,
          wordCount: words,
        },
      };
    }

    default:
      return { content: JSON.stringify({ error: `Unknown tool: ${name}` }) };
  }
}
