import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  TRANSCRIPTIONS_PER_DAY,
  TRANSCRIPTIONS_PER_MINUTE,
  errorName,
  transcriptionLimitReached,
  type TranscriptionCount,
} from '../../supabase/functions/audio-transcription/rules';
import { ECHO_MAX_AUDIO_BYTES } from '@/lib/echo/recording-limits';
import { STAFF_ROLES } from '@/lib/server/staff-roles';

const source = readFileSync(
  join(process.cwd(), 'supabase/functions/audio-transcription/index.ts'),
  'utf8'
);
const NOW = Date.parse('2026-12-23T12:00:00Z');

const counts = (minute: number | null, day: number | null) => async (q: TranscriptionCount) =>
  q.onlyOk ? day : minute;

describe('trascrizione: limiti d’uso', () => {
  it('app e funzione accettano lo stesso peso', () => {
    const [, mega] = source.match(/const MAX_AUDIO_BYTES = (\d+) \* 1024 \* 1024;/) ?? [];
    expect(Number(mega) * 1024 * 1024).toBe(ECHO_MAX_AUDIO_BYTES);
  });

  it('lascia passare sotto i limiti e ferma al raggiungimento', async () => {
    expect(
      await transcriptionLimitReached(counts(TRANSCRIPTIONS_PER_MINUTE - 1, TRANSCRIPTIONS_PER_DAY - 1), NOW)
    ).toBeNull();
    expect(await transcriptionLimitReached(counts(TRANSCRIPTIONS_PER_MINUTE, 0), NOW)).toBe(
      'transcription_limit_burst'
    );
    expect(await transcriptionLimitReached(counts(0, TRANSCRIPTIONS_PER_DAY), NOW)).toBe(
      'transcription_limit_daily'
    );
  });

  it('conta un minuto per tutte le richieste e 24 ore solo per le riuscite', async () => {
    const seen: TranscriptionCount[] = [];
    await transcriptionLimitReached(async (q) => {
      seen.push(q);
      return 0;
    }, NOW);
    expect(seen).toEqual([
      { since: '2026-12-23T11:59:00.000Z', onlyOk: false },
      { since: '2026-12-22T12:00:00.000Z', onlyOk: true },
    ]);
  });

  it('se il registro non si legge non blocca chi racconta', async () => {
    expect(await transcriptionLimitReached(counts(null, null), NOW)).toBeNull();
  });

  it('lo staff esente è lo stesso del server', () => {
    const inline = source.match(/const STAFF_ROLES = (\[[^\]]+\])/)?.[1] ?? '[]';
    expect(JSON.parse(inline).sort()).toEqual(Array.from(STAFF_ROLES as Iterable<string>).sort());
  });
});

describe('trascrizione: i registri non contengono il racconto', () => {
  it('nessuna scrittura nei registri cita testo, risposta del fornitore o batch_id', () => {
    const logs = source.match(/console\.(?:log|error|warn|info)\([^;]*\);/g) ?? [];
    expect(logs.length).toBeGreaterThan(3);
    for (const line of logs) {
      expect(line).not.toMatch(
        /pollText|startText|pollJson|startJson|dataObj|batchId|pollUrl|transcribedText(?!\.length)/
      );
    }
  });

  it('la risposta grezza del fornitore non torna nemmeno al browser', () => {
    expect(source).not.toMatch(/\$\{(?:pollText|startText)\}/);
  });

  it('dell’errore resta solo il nome: il messaggio di JSON.parse cita il testo', () => {
    let err: unknown;
    try {
      JSON.parse('ricordo privato');
    } catch (e) {
      err = e;
    }
    expect(errorName(err)).toBe('SyntaxError');
    expect(errorName('ricordo privato')).toBe('unknown');
  });
});
