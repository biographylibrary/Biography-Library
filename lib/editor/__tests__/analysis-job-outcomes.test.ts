import { describe, expect, it } from 'vitest';
import {
  applyScreeningOutcome,
  mergePublishedBiographyFields,
  normalizeScreeningOutcome,
  outcomeFromFailedJob,
} from '@/lib/editor/analysis-job-outcomes';
import { getChapterCooldownState } from '@/lib/biography-chapter-cooldown';

describe('analysis-job-outcomes', () => {
  it('dubbi lievi: la biografia torna modificabile', () => {
    const outcome = normalizeScreeningOutcome({ result: 'author_check', returnedTo: 'final_version', isRescreen: false });
    const expected = { biographyStatus: 'final_version', aiScreeningResult: null, toast: { key: 'author_check' } };
    if (!outcome || outcome.result === 'status_changed') throw new Error('esito inatteso');
    expect(applyScreeningOutcome(outcome)).toMatchObject(expected);
    expect(normalizeScreeningOutcome({ result: 'author_check', returnedTo: 'altro' })).toMatchObject({ returnedTo: 'draft' });
  });

  it('foto non controllate: l’autore può riprovare', () => {
    const outcome = normalizeScreeningOutcome({ result: 'under_review', screeningDetail: 'photos_unchecked' });
    if (!outcome || outcome.result === 'status_changed') throw new Error('esito inatteso');
    expect(applyScreeningOutcome(outcome).aiScreeningResult).toBe('ai_error');
  });

  it('che cosa si mostra per ogni esito', () => {
    expect(applyScreeningOutcome({ result: 'held_for_original', returnedTo: 'final_version', screeningStatus: 'passed' })).toMatchObject({
      biographyStatus: 'final_version',
      aiScreeningResult: null,
      toast: { key: 'held_for_original' },
    });
    expect(applyScreeningOutcome({ result: 'published', screeningStatus: 'passed' })).toMatchObject({
      biographyStatus: 'published',
      aiScreeningResult: 'passed',
    });
    expect(
      applyScreeningOutcome({ result: 'under_review', screeningDetail: 'flagged', isRescreen: false })
    ).toMatchObject({ aiScreeningResult: 'flagged' });
    expect(
      applyScreeningOutcome({ result: 'under_review', screeningDetail: 'ai_error', isRescreen: false })
    ).toMatchObject({ aiScreeningResult: 'ai_error' });
    expect(
      applyScreeningOutcome({ result: 'under_review', screeningDetail: 'incomplete', isRescreen: false })
    ).toMatchObject({ aiScreeningResult: 'pending', toast: { key: 'incomplete' } });
  });

  it('in attesa dell’originale: torna da dove era partita', () => {
    const held = { result: 'held_for_original', screeningStatus: 'passed' };
    expect(normalizeScreeningOutcome({ ...held, returnedTo: 'draft' })).toMatchObject({ returnedTo: 'draft' });
    // Lavori registrati prima di questo campo.
    expect(normalizeScreeningOutcome(held)).toMatchObject({ returnedTo: 'final_version' });
  });

  it('spostata dallo staff durante il controllo: l’esito arriva alla pagina', () => {
    expect(normalizeScreeningOutcome({ result: 'status_changed', isRescreen: true })).toEqual({
      result: 'status_changed',
      isRescreen: true,
    });
  });

  it('failed/interrupted → ai_error', () => {
    const o = outcomeFromFailedJob();
    expect(o.result).toBe('under_review');
    if (o.result === 'under_review') expect(o.screeningDetail).toBe('ai_error');
  });

  it('normalize rifiuta too_long e forme sconosciute', () => {
    const n = normalizeScreeningOutcome({
      result: 'under_review',
      screeningDetail: 'too_long',
    });
    expect(n?.result).toBe('under_review');
    if (n?.result === 'under_review') expect(n.screeningDetail).toBeUndefined();
  });

  it('dopo published: merge dei campi dalla riga → banner cooldown con giorni veri', () => {
    const future = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
    const local = {
      status: 'published' as const,
      published_at: null as string | null,
      next_chapter_available_at: null as string | null,
      chapters_count: 0,
      last_chapter_published_at: null as string | null,
      final_pdf_url: null as string | null,
      listing_cover_url: null as string | null,
    };
    expect(getChapterCooldownState(local)?.daysRemaining).toBe(0);

    const merged = mergePublishedBiographyFields(local, {
      published_at: new Date().toISOString(),
      next_chapter_available_at: future,
      chapters_count: 1,
      last_chapter_published_at: new Date().toISOString(),
      final_pdf_url: 'https://cdn/final.pdf',
      listing_cover_url: 'https://cdn/cover.png',
    });
    expect(merged.next_chapter_available_at).toBe(future);
    expect(merged.chapters_count).toBe(1);
    expect(getChapterCooldownState(merged)?.daysRemaining).toBeGreaterThan(300);
  });
});
