import { beforeEach, describe, expect, it, vi } from 'vitest';

const notify = vi.hoisted(() => vi.fn(async (_params: Record<string, unknown>) => true));
vi.mock('@/lib/server/email/publication-helpers', () => ({ notifyAuthorPublicationEmail: notify }));

import { addMonths, completionStage } from '@/lib/completion-deadline';
import {
  applyCompletionChoice,
  grantMoreTime,
  leaveTimeForCorrections,
  runCompletionDeadlines,
} from '@/lib/server/completion-deadline';
import { createFakeDb, type Row } from './helpers/fake-supabase';

const DUE = '2027-06-25T10:00:00.000Z';
const at = (iso: string) => new Date(iso);
const bio = (extra: Row = {}): Row => ({
  id: 'b1',
  user_id: 'u1',
  status: 'draft',
  is_frozen: false,
  frozen_reason: null,
  visibility: 'private',
  share_token: null,
  published_at: null,
  translation_of: null,
  completion_due_at: DUE,
  completion_extended_at: null,
  completion_notices: null,
  ...extra,
});
const db = (...rows: Row[]) =>
  createFakeDb({ biographies: rows, profiles: [{ id: 'u1', language: 'it' }] });
const paused = (extra: Row = {}) => bio({ is_frozen: true, frozen_reason: 'deadline', completion_notices: 3, ...extra });

beforeEach(() => notify.mockClear());

describe('date', () => {
  it('non salta i mesi corti', () => {
    expect(addMonths(at('2026-08-31T10:00:00Z'), 6).toISOString()).toBe('2027-02-28T10:00:00.000Z');
    expect(addMonths(at('2027-05-31T10:00:00Z'), -3).toISOString()).toBe('2027-02-28T10:00:00.000Z');
  });

  it('avvisa a tre mesi, a un mese e alla scadenza', () => {
    expect(completionStage(DUE, at('2027-03-25T09:59:00Z'))).toBe(0);
    expect(completionStage(DUE, at('2027-03-25T10:00:00Z'))).toBe(1);
    expect(completionStage(DUE, at('2027-05-25T10:00:00Z'))).toBe(2);
    expect(completionStage(DUE, at(DUE))).toBe(3);
  });
});

describe('lavoro quotidiano', () => {
  it('manda ogni avviso una volta sola e alla fine mette in pausa, senza cambiare la visibilità', async () => {
    const { client, tables } = db(bio());
    expect(await runCompletionDeadlines(client, at('2027-03-24T00:00:00Z'))).toEqual({ reminded: 0, paused: 0 });
    expect(await runCompletionDeadlines(client, at('2027-03-26T00:00:00Z'))).toEqual({ reminded: 1, paused: 0 });
    expect(await runCompletionDeadlines(client, at('2027-03-27T00:00:00Z'))).toEqual({ reminded: 0, paused: 0 });
    expect(await runCompletionDeadlines(client, at('2027-05-26T00:00:00Z'))).toEqual({ reminded: 1, paused: 0 });
    expect(await runCompletionDeadlines(client, at('2027-06-26T00:00:00Z'))).toEqual({ reminded: 0, paused: 1 });
    expect(await runCompletionDeadlines(client, at('2027-06-27T00:00:00Z'))).toEqual({ reminded: 0, paused: 0 });
    expect(tables.biographies[0]).toMatchObject({
      is_frozen: true,
      frozen_reason: 'deadline',
      visibility: 'private',
      status: 'draft',
    });
    expect(notify.mock.calls.map(([p]) => p.templateId)).toEqual([
      'completion_reminder',
      'completion_reminder',
      'completion_paused',
    ]);
    expect((notify.mock.calls[0][0].vars as Row).dueDate).toBe('25 giugno 2027');
  });

  it('non tocca chi ha pubblicato, condiviso, è in revisione o è bloccato dallo staff', async () => {
    const { client } = db(
      bio({ id: 'a', published_at: '2027-01-01' }),
      bio({ id: 'b', visibility: 'link-only' }),
      bio({ id: 'c', status: 'under_review' }),
      bio({ id: 'd', is_frozen: true, frozen_reason: 'admin_action' }),
      bio({ id: 'e', translation_of: 'x' }),
      bio({ id: 'f', completion_due_at: null })
    );
    expect(await runCompletionDeadlines(client, at('2028-01-01T00:00:00Z'))).toEqual({ reminded: 0, paused: 0 });
  });
});

describe('scelta dell’autore', () => {
  const now = at('2027-07-01T00:00:00Z');
  const choose = (client: ReturnType<typeof db>['client'], choice: 'publish' | 'link' | 'extend', userId = 'u1') =>
    applyCompletionChoice(client, { biographyId: 'b1', userId, choice, now });

  it('la proroga riapre la biografia per sei mesi, una volta sola', async () => {
    const { client, tables } = db(paused());
    expect(await choose(client, 'extend')).toMatchObject({ ok: true, dueAt: '2028-01-01T00:00:00.000Z' });
    expect(tables.biographies[0]).toMatchObject({ is_frozen: false, frozen_reason: null, completion_notices: null });
    expect(await choose(client, 'extend')).toMatchObject({ ok: false, error: 'already_extended' });
  });

  it('chi proroga in anticipo non perde il tempo che aveva', async () => {
    const { client } = db(bio({ completion_due_at: '2027-08-01T00:00:00.000Z' }));
    expect(await choose(client, 'extend')).toMatchObject({ dueAt: '2028-02-01T00:00:00.000Z' });
  });

  it('chi vuole pubblicare ha 30 giorni', async () => {
    const { client, tables } = db(paused());
    expect(await choose(client, 'publish')).toMatchObject({ dueAt: '2027-07-31T00:00:00.000Z' });
    expect(tables.biographies[0]).toMatchObject({ is_frozen: false, visibility: 'private' });
  });

  it('la condivisione con il link crea il codice e conserva quello che c’era', async () => {
    const first = db(paused());
    const result = await choose(first.client, 'link');
    expect(result).toMatchObject({ ok: true, shareToken: expect.stringMatching(/^[0-9a-f]{48}$/) });
    expect(first.tables.biographies[0]).toMatchObject({ visibility: 'link-only', is_frozen: false });
    expect(await choose(db(paused({ share_token: 'vecchio' })).client, 'link')).toMatchObject({ shareToken: 'vecchio' });
  });

  it('non serve ad altri, né a togliere un blocco dello staff', async () => {
    expect(await choose(db(paused()).client, 'publish', 'u2')).toMatchObject({ status: 404 });
    expect(await choose(db(bio({ is_frozen: true, frozen_reason: 'admin_action' })).client, 'extend')).toMatchObject({
      error: 'not_applicable',
    });
    expect(await choose(db(bio({ status: 'under_review' })).client, 'link')).toMatchObject({ error: 'not_applicable' });
  });

  it('chi ha già scelto il link dalle impostazioni durante la pausa può riaprirla', async () => {
    expect(await choose(db(paused({ visibility: 'link-only' })).client, 'link')).toMatchObject({ ok: true });
  });
});

describe('staff e revisione', () => {
  it('concede altri sei mesi senza consumare la proroga dell’autore', async () => {
    const { client, tables } = db(paused());
    expect(await grantMoreTime(client, 'b1', at('2027-07-01T00:00:00Z'))).toBe(true);
    expect(tables.biographies[0]).toMatchObject({
      is_frozen: false,
      completion_due_at: '2028-01-01T00:00:00.000Z',
      completion_extended_at: null,
    });
    expect(await grantMoreTime(client, 'b1', at('2027-07-01T00:00:00Z'), { onlyPaused: true })).toBe(false);
  });

  it('chi riceve correzioni ha almeno 30 giorni, chi non ha scadenza resta senza', async () => {
    const { client, tables } = db(bio(), bio({ id: 'b2', completion_due_at: null }));
    await leaveTimeForCorrections(client, 'b1', at('2027-06-24T00:00:00Z'));
    await leaveTimeForCorrections(client, 'b2', at('2027-06-24T00:00:00Z'));
    expect(tables.biographies.map((b) => b.completion_due_at)).toEqual(['2027-07-24T00:00:00.000Z', null]);
  });
});
