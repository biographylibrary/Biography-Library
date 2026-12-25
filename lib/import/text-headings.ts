import { parse, NodeType, type HTMLElement } from 'node-html-parser';

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Testo semplice in paragrafi. Se non c'è nessuna riga vuota, ogni riga è un paragrafo. */
export function linesToHtml(text: string): string {
  const lines = text.replace(/\r\n?/g, '\n').trim();
  return lines
    .split(/\n[ \t]*\n/.test(lines) ? /\n(?:[ \t]*\n)+/ : '\n')
    .filter((paragraph) => paragraph.trim())
    .map((paragraph) => {
      const html = paragraph
        .trim()
        .split('\n')
        .map((line) => {
          // «# Titolo» vale solo nel testo semplice: in un file Word è testo.
          const title = /^#[ \t]+(.+)$/.exec(line.trim())?.[1];
          return title ? `</p><h1>${escapeHtml(title)}</h1><p>` : escapeHtml(line);
        })
        .join('<br>');
      return `<p>${html}</p>`.replace(/<br>(<\/p>)|(<p>)<br>/g, '$1$2').replace(/<p><\/p>/g, '');
    })
    .join('');
}

/** Modi di scrivere un titolo senza formattazione: vale il primo che compare nel testo. */
const TEXT_HEADINGS = [
  /^##\s+(.+)$/,
  /^===\s+(.+)\s+===$/,
  /^---\s+(.+)\s+---$/,
  /^\*\*\*\s+(.+)\s+\*\*\*$/,
];

const lineText = (html: string) => parse(html, { comment: false }).text.trim();

/**
 * Fa titoli delle righe come «## Infanzia» o «=== Infanzia ===». Il resto non si tocca: il testo
 * prima del primo titolo resta in testa e la formattazione rimane.
 */
export function markTextHeadings(html: string): string {
  const nodes = parse(html, { comment: false }).childNodes;
  const linesOf = (node: (typeof nodes)[number]): string[] | null => {
    if (node.nodeType !== NodeType.ELEMENT_NODE) return null;
    const element = node as HTMLElement;
    return element.rawTagName.toLowerCase() === 'p' ? element.innerHTML.split(/<br\s*\/?>/i) : null;
  };
  const lines = nodes.flatMap((node) => linesOf(node) ?? []).map(lineText);
  const hasChapters = /<h1\b/i.test(html);
  // Se il testo ha già i capitoli, solo «## …» è un titolo, e sta al loro interno.
  const pattern = (hasChapters ? TEXT_HEADINGS.slice(0, 1) : TEXT_HEADINGS).find((p) => lines.some((line) => p.test(line)));
  if (!pattern) return html;
  const tag = hasChapters ? 'h2' : 'h1';

  return nodes
    .map((node) => {
      const own = linesOf(node);
      if (!own?.some((line) => pattern.test(lineText(line)))) return node.toString();
      let out = '';
      let body: string[] = [];
      const flush = () => {
        if (body.some((line) => lineText(line))) out += `<p>${body.join('<br>')}</p>`;
        body = [];
      };
      for (const line of own) {
        const title = pattern.exec(lineText(line))?.[1];
        if (title) {
          flush();
          out += `<${tag}>${escapeHtml(title.trim())}</${tag}>`;
        } else {
          body.push(line);
        }
      }
      flush();
      return out;
    })
    .join('');
}
