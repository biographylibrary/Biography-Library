// @vitest-environment jsdom
/** Segni e numeri scritti da chi racconta: devono restare testo, e il foglio non deve mai bloccarsi. */
import { Editor } from '@tiptap/core';
import { describe, expect, it } from 'vitest';
import { htmlToArchiveMarkdown, normalizeArchiveMarkdown, storedToSafeHtml } from '@/lib/archive-markdown';
import { archiveMarkdownToEditorHtml, archiveTiptapExtensions } from '@/lib/editor-archive-tiptap';
import { editorLoadMatchesStored } from '@/lib/editor-load-guard';

/** Il testo aperto nell'editor, com'è a schermo e se corrisponde a quello salvato. */
function open(markdown: string) {
  const editor = new Editor({
    extensions: archiveTiptapExtensions(),
    content: archiveMarkdownToEditorHtml(markdown),
  });
  const result = { html: editor.getHTML(), matches: editorLoadMatchesStored(markdown, editor) };
  editor.destroy();
  return result;
}

/** Salva, riapre e salva di nuovo. */
function save(html: string): string {
  const saved = normalizeArchiveMarkdown(htmlToArchiveMarkdown(html));
  const again = open(saved);
  expect(again.matches).toBe(true);
  expect(normalizeArchiveMarkdown(htmlToArchiveMarkdown(again.html))).toBe(saved);
  return saved;
}

function typed(text: string): string {
  const editor = new Editor({ extensions: archiveTiptapExtensions(), content: '' });
  for (const ch of text) {
    const { view } = editor;
    const { from, to } = view.state.selection;
    const insert = () => view.state.tr.insertText(ch, from, to);
    if (!view.someProp('handleTextInput', (f) => f(view, from, to, ch, insert))) view.dispatch(insert());
  }
  const html = editor.getHTML();
  editor.destroy();
  return html;
}

describe('numeri a inizio riga', () => {
  it('un anno o un giorno scritto a mano resta testo', () => {
    expect(typed('1946. Nacque mio fratello.')).toBe('<p>1946. Nacque mio fratello.</p>');
    expect(typed('8. settembre 1943')).toBe('<p>8. settembre 1943</p>');
  });
  it('«1. » comincia un elenco', () => {
    expect(typed('1. pane')).toContain('<ol><li><p>pane</p></li></ol>');
  });
  it('un elenco che parte da un altro numero lo conserva', () => {
    const saved = save('<ol start="1946"><li><p>Nacque mio fratello.</p></li><li><p>La Repubblica.</p></li></ol>');
    expect(saved).toBe('1946. Nacque mio fratello.\n1947. La Repubblica.');
    expect(storedToSafeHtml(saved)).toContain('<ol start="1946">');
  });
});

describe('elenchi vicini', () => {
  it.each(['ul', 'ol'])('due elenchi %s restano due', (tag) => {
    const saved = save(`<${tag}><li><p>pane</p></li></${tag}><${tag}><li><p>uova</p></li></${tag}>`);
    expect(open(saved).html.split(`<${tag}>`)).toHaveLength(3);
  });
  it('una citazione dentro una voce resta lì', () => {
    const saved = save('<ul><li><p>voce</p><blockquote><p>cita</p></blockquote></li><li><p>altra</p></li></ul>');
    expect(open(saved).html).toContain('<li><p>voce</p><blockquote><p>cita</p></blockquote></li>');
  });
});

describe('segni che per Markdown vogliono dire altro', () => {
  it.each([
    ['firma', '<p>Con affetto,<br>--<br>Nonna Maria</p>'],
    ['somma', '<p>Totale<br>=<br>fine</p>'],
    ['tabella', '<p>nome | anno<br>--- | ---<br>Anna | 1943</p>'],
    ['trattini in elenco', '<ul><li><p>--<br>fine</p></li></ul>'],
    ['titolo con #', '<h1>Sonata in do #</h1>'],
    ['famiglia', '<p>Ciao 👨‍👩‍👧 a tutti</p>'],
  ])('%s: si rilegge uguale', (_name, html) => {
    expect(open(save(html)).html).toBe(html);
  });

  it('un indirizzo con parentesi o & non cambia a ogni apertura', () => {
    const saved = save('<p><a href="https://example.org/a_(b)?x=1&amp;y=2">sito</a></p>');
    expect(storedToSafeHtml(saved)).toContain('href="https://example.org/a_(b)?x=1&amp;y=2"');
  });
});
