import { describe, expect, it } from 'vitest';
import { pickReviewer } from '@/lib/server/reviewer-assignment';
import { createFakeDb } from './helpers/fake-supabase';

const person = (id: string, extra: Record<string, unknown> = {}) => ({
  id, role: 'reviewer', language: 'it', account_status: 'active', ...extra,
});
const pick = (
  profiles: Record<string, unknown>[],
  params: Parameters<typeof pickReviewer>[1],
  extra: Record<string, Record<string, unknown>[]> = {}
) => pickReviewer(createFakeDb({ profiles, reviewer_languages: [], moderation_reports: [], ...extra }).client, params);

describe('pickReviewer', () => {
  it('«it-CH» va a chi legge l’italiano', async () => {
    const people = [person('fr', { language: 'fr' }), person('it')];
    expect(await pick(people, { contentLanguage: 'it-CH' })).toEqual({ reviewerId: 'it', languageMatch: true });
  });

  it('le lingue impostate valgono più di quella del profilo', async () => {
    const languages = { reviewer_languages: [{ user_id: 'a', language_code: 'de' }] };
    expect(await pick([person('a'), person('b')], { contentLanguage: 'de' }, languages)).toEqual({ reviewerId: 'a', languageMatch: true });
    expect((await pick([person('a'), person('b')], { contentLanguage: 'it' }, languages)).reviewerId).toBe('b');
  });

  it('se nessuno legge la lingua lo dice, invece di assegnare in silenzio', async () => {
    expect(await pick([person('a')], { contentLanguage: 'pt' })).toEqual({ reviewerId: 'a', languageMatch: false });
  });

  it('mai all’autore né a un account sospeso', async () => {
    const people = [person('autore'), person('sospeso', { account_status: 'suspended' })];
    expect(await pick(people, { contentLanguage: 'it', authorId: 'autore' })).toEqual({ reviewerId: null, languageMatch: false });
  });

  it('il super admin riceve il caso solo se è l’unico a leggere la lingua', async () => {
    const people = [person('admin', { role: 'admin' }), person('super', { role: 'super_admin' })];
    expect((await pick(people, { contentLanguage: 'it' })).reviewerId).toBe('admin');
    expect((await pick([person('admin', { language: 'fr' }), people[1]], { contentLanguage: 'it' })).reviewerId).toBe('super');
  });

  it('a parità di lingua sceglie chi ha meno casi aperti', async () => {
    const reports = [{ id: 'r', assigned_to: 'a', status: 'in_review', assigned_at: '2026-01-01T00:00:00Z' }];
    expect((await pick([person('a'), person('b')], { contentLanguage: 'it' }, { moderation_reports: reports })).reviewerId).toBe('b');
  });

  it('chi ha già seguito la biografia resta, se è ancora attivo e legge la lingua', async () => {
    const people = [person('a'), person('b'), person('c', { language: 'fr' })];
    const reports = { moderation_reports: [{ id: 'r', assigned_to: 'b', status: 'assigned' }] };
    expect((await pick(people, { contentLanguage: 'it', preferredReviewerId: 'b' }, reports)).reviewerId).toBe('b');
    expect((await pick(people, { contentLanguage: 'it', preferredReviewerId: 'c' }, reports)).reviewerId).toBe('a');
  });
});
