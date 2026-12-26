function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // Per ultima: chi ha scritto «&lt;» come testo deve ritrovarlo, non vederlo diventare «<».
    .replace(/&amp;/g, '&');
}

/**
 * Un `<br>` seguito dal suo a capo letterale (come lo scrive il lettore di Markdown: `<br>\n`) è
 * un solo a capo, da non contare due volte.
 */
function collapseBreakNewlines(html: string): string {
  return html.replace(/<br\s*\/?>[ \t]*\r?\n?/gi, '<br>');
}

export function stripHtmlToPlain(html: string): string {
  return decodeHtmlEntities(
    collapseBreakNewlines(html)
      .replace(/<p[^>]*>/gi, '')
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/li>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}
