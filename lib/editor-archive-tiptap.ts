import { wrappingInputRule, type Node } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Link } from '@tiptap/extension-link';
import { Markdown } from '@tiptap/markdown';
import type { Extensions } from '@tiptap/react';
import { archiveMarkdownToHtml, normalizeArchiveMarkdown } from '@/lib/archive-markdown';

/**
 * Explicit Link only: TipTap 3 StarterKit already bundles Link with autolink
 * defaults. We disable StarterKit's Link and register our own so pasteRules
 * cannot invent links from "consumo.La" (.La is a real TLD).
 */
const ArchiveLink = Link.extend({
  addPasteRules() {
    return [];
  },
}).configure({
  openOnClick: false,
  autolink: false,
  linkOnPaste: false,
  shouldAutoLink: () => false,
  defaultProtocol: 'https',
  protocols: ['http', 'https'],
  HTMLAttributes: {
    rel: 'noopener noreferrer nofollow',
    target: '_blank',
  },
});

/**
 * L'elenco numerato nasce da solo soltanto con «1. ». Prima bastava un numero qualsiasi: chi scriveva
 * «1946. Nacque mio fratello» si trovava un elenco al posto dell'anno.
 */
const ArchiveStarterKit = StarterKit.extend({
  addExtensions() {
    return (this.parent?.() ?? []).map((extension) =>
      extension.name === 'orderedList'
        ? (extension as Node).extend({
            addInputRules() {
              return [
                wrappingInputRule({ find: /^1\.\s$/, type: this.type, joinPredicate: () => false }),
              ];
            },
          })
        : extension
    );
  },
});

/**
 * TipTap extensions for the archive document.
 * Load path uses archiveMarkdownToEditorHtml (not TipTap contentType markdown):
 * TipTap Markdown drops block text after a leading ordered/bullet list.
 * Storage still goes through lib/archive-markdown (escape + NFC + ***).
 */
export function archiveTiptapExtensions(placeholder?: string): Extensions {
  const extensions: Extensions = [
    Markdown.configure({
      markedOptions: {
        gfm: false,
        breaks: false,
      },
    }),
    ArchiveStarterKit.configure({
      heading: { levels: [1, 2, 3] },
      strike: false,
      code: false,
      codeBlock: false,
      underline: false,
      // TipTap 3 StarterKit includes Link; configure off and use ArchiveLink.
      link: false,
      // Scene separator (***) stays enabled (StarterKit default).
    }),
    ArchiveLink,
  ];
  if (placeholder) {
    extensions.push(Placeholder.configure({ placeholder }));
  }
  return extensions;
}

/** HTML TipTap can load without the Markdown extension parse bug after lists. */
export function archiveMarkdownToEditorHtml(stored: string): string {
  const md = normalizeArchiveMarkdown(stored || '');
  if (!md) return '';
  // L'editor vuole un paragrafo in testa a ogni voce: senza, spezza l'elenco in due.
  return archiveMarkdownToHtml(md).replace(
    /<li>\s*(?=<(?:ul|ol|blockquote|h[1-3]|hr)\b)/g,
    '<li><p></p>'
  );
}
