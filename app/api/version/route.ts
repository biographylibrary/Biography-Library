import { NextResponse } from 'next/server';
import { APP_VERSION } from '@/lib/app-version';

export const dynamic = 'force-dynamic';

/** Versione pubblicata. Pubblica e senza dati: serve all'app aperta per sapere se è rimasta indietro. */
export async function GET() {
  return NextResponse.json({ version: APP_VERSION }, { headers: { 'Cache-Control': 'no-store' } });
}
