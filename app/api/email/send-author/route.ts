import { NextResponse } from 'next/server';

/**
 * Le email delle decisioni partono dal server insieme alla decisione (`decideCase`).
 * Una pagina dello staff aperta con la versione precedente chiama ancora questa rotta subito dopo:
 * risponde che va tutto bene e non spedisce nulla, altrimenti l'autore riceverebbe due email.
 * Si può togliere quando nessuna pagina la chiama più.
 */
export async function POST() {
  return NextResponse.json({ ok: true });
}
