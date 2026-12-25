import { NextResponse } from 'next/server';
import { readSupportConfig } from '@/lib/server/support-config';

export const dynamic = 'force-dynamic';

/** Dice al browser se la pagina «Sostienici» è accesa: spenta, non si invita nessuno. */
export function GET() {
  return NextResponse.json({ live: readSupportConfig() !== null }, { headers: { 'Cache-Control': 'no-store' } });
}
