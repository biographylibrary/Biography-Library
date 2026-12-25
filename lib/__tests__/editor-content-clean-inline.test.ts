import { describe, expect, it } from 'vitest';
import { cleanEditorIncomingHtml } from '@/lib/editor-content-clean';

const markdown = (html: string) => cleanEditorIncomingHtml(html).markdown;

describe('testo in arrivo: a capo e formattazione', () => {
  it('una frase con un a capo resta una, con il suo grassetto', () => {
    expect(markdown('<div>Nacqui a <b>Lugano</b> nel <i>1943</i>.<br>Poi la guerra.</div>')).toBe(
      'Nacqui a **Lugano** nel *1943*.  \nPoi la guerra.'
    );
    expect(markdown('<p>Uno <b>due</b> tre<br>quattro</p>')).toBe('Uno **due** tre  \nquattro');
  });
  it('due a capo di fila cominciano un paragrafo', () => {
    expect(markdown('Uno<br><br>Due')).toBe('Uno\n\nDue');
  });
  it('grassetto e corsivo scritti come stile', () => {
    expect(
      markdown('<p><span style="font-weight: 700">forte</span> e <span style="font-style: italic">voce</span></p>')
    ).toBe('**forte** e *voce*');
    expect(markdown('<b style="font-weight:normal"><p>Da Google</p></b>')).toBe('Da Google');
  });
  it('un indirizzo di posta resta scritto, un collegamento web resta un collegamento', () => {
    expect(markdown('<p><a href="mailto:anna@example.org">Anna</a></p>')).toBe('Anna (anna@example.org)');
    expect(markdown('<p><a href="https://example.org">il sito</a></p>')).toBe('[il sito](https://example.org)');
  });
  it('un elenco conserva il numero di partenza', () => {
    expect(markdown('<ol start="5"><li>cinque</li><li>sei</li></ol>')).toBe('5. cinque\n6. sei');
  });
  it('i caratteri invisibili non entrano', () => {
    expect(markdown('<p>Lu\u200Bgano</p>')).toBe('Lugano');
  });
  it('una voce scritta con il pallino conserva il grassetto', () => {
    expect(markdown('<p>• pane <b>nero</b></p>')).toBe('- pane **nero**');
  });
});
