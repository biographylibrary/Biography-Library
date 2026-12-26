/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';
import { createFakeDb, type FakeDb } from '@/lib/server/__tests__/helpers/fake-supabase';

const t = translations.it;
const state = vi.hoisted(() => ({ db: null as unknown, role: 'admin', action: null as unknown, fetch: null as unknown }));
vi.mock('@/lib/supabase', () => ({ supabase: { from: (table: string) => (state.db as FakeDb).client.from(table) } }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
const user = { id: 'rev' };
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user, role: state.role }) }));
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: (...a: unknown[]) => (state.fetch as (...x: unknown[]) => unknown)(...a) }));
vi.mock('@/lib/admin/biography-actions-client', () => ({
  AdminBiographyActionError: class extends Error {
    constructor(message: string, readonly code: string | null) {
      super(message);
    }
  },
  runAdminBiographyAction: (...a: unknown[]) => (state.action as (...x: unknown[]) => unknown)(...a),
}));

const toastError = vi.hoisted(() => vi.fn());
vi.mock('sonner', () => ({ toast: { error: toastError, success: vi.fn() } }));

import { AdminBiographyActionError } from '@/lib/admin/biography-actions-client';
import AdminReviewPage from '@/app/admin/review/page';

const bio = (id: string, extra: Record<string, unknown> = {}) => ({
  id, title: `Vita ${id}`, author_name: 'A', user_id: 'autore', record_language_tag: 'it-CH', status: 'under_review',
  updated_at: '2026-12-01T00:00:00Z', reviewed_by: null, ai_screening_status: 'ai_error', ...extra,
});
const report = (id: string, biography_id: string, ai_analysis: Record<string, unknown>, assigned_to: string | null = 'rev') => ({
  id, biography_id, origin: 'screening', status: 'assigned', assigned_to, ai_analysis, created_at: '2026-12-01T00:00:00Z',
});

const action = vi.fn();
const fetchMock = vi.fn();
function open(biographies: Record<string, unknown>[], reports: Record<string, unknown>[] = [], role = 'admin') {
  state.role = role;
  state.db = createFakeDb({
    biographies, moderation_reports: reports, reviewer_languages: [],
    profiles: [{ id: 'rev', language: 'it' }],
  });
  return render(<AdminReviewPage />);
}

beforeEach(() => {
  action.mockReset().mockResolvedValue({ notified: true });
  toastError.mockReset();
  // I nomi arrivano dal server: un revisore non legge i profili degli altri.
  fetchMock.mockReset().mockImplementation(async (url: string) =>
    url === '/api/admin/people'
      ? new Response(JSON.stringify({ people: [{ id: 'rev', name: 'Giulia', email: null }] }))
      : new Response('{"jobId":"j"}', { status: 202 })
  );
  state.action = action;
  state.fetch = fetchMock;
});
afterEach(cleanup);

describe('coda di revisione', () => {
  it('mostra anche i casi senza passaggi, con il motivo e chi se ne occupa', async () => {
    open([bio('a')], [report('r', 'a', { cause: 'incomplete' })]);
    await screen.findByText('Vita a');
    expect(screen.getByText(t.admin.reviewCauseIncomplete)).toBeTruthy();
    expect(screen.getByText('Assegnata a Giulia')).toBeTruthy();
  });

  it('una biografia senza caso resta visibile', async () => {
    open([bio('a')]);
    await screen.findByText('Vita a');
    expect(screen.getByText(t.admin.reviewUnassigned)).toBeTruthy();
  });

  it('durante il controllo non si può approvare', async () => {
    open([bio('a', { ai_screening_status: 'pending', updated_at: new Date().toISOString() })]);
    await screen.findByText(t.admin.reviewChecking);
    expect(screen.queryByText(t.admin.reviewApprove)).toBeNull();
  });

  it('la gravità si vede, dai passaggi più gravi', async () => {
    open([bio('a', { ai_screening_status: 'flagged' })], [
      report('r', 'a', { flagged_passages: [
        { text: 'frase lieve', section_key: 'freeflow', reason: 'x', level: 1 },
        { text: 'frase grave', section_key: 'freeflow', reason: 'y', level: 3 },
      ] }),
    ]);
    fireEvent.click(await screen.findByLabelText(t.admin.reviewExpand));
    const labels = screen.getAllByText(new RegExp(`^(${t.admin.reviewSeverity1}|${t.admin.reviewSeverity3})$`));
    expect(labels.map((l) => l.textContent)).toEqual([t.admin.reviewSeverity3, t.admin.reviewSeverity1]);
  });

  it('prima di approvare una lingua non propria chiede conferma', async () => {
    open([bio('a', { record_language_tag: 'pt' })], [report('r', 'a', { cause: 'check_failed', language_match: false })]);
    expect(await screen.findByText(t.admin.reviewNoReader)).toBeTruthy();
    fireEvent.click(screen.getByText(t.admin.reviewApprove));
    await screen.findByText(t.admin.reviewLanguageTitle);
    expect(action).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText(t.admin.reviewLanguageProceed));
    await waitFor(() => expect(action).toHaveBeenCalledWith('a', 'approve'));
  });

  it('chi è solo revisore vede la propria lingua, i casi suoi e quelli che nessuno legge', async () => {
    open(
      [bio('it'), bio('de', { record_language_tag: 'de' }), bio('mio', { record_language_tag: 'fr' }), bio('pt', { record_language_tag: 'pt' })],
      [report('1', 'mio', {}), report('2', 'pt', { language_match: false }, 'altro'), report('3', 'de', { language_match: true }, 'altro')],
      'reviewer'
    );
    await screen.findByText('Vita it');
    expect(screen.getByText('Vita mio')).toBeTruthy();
    expect(screen.getByText('Vita pt')).toBeTruthy();
    expect(screen.queryByText('Vita de')).toBeNull();
  });

  it('ripete il controllo automatico', async () => {
    open([bio('a')], [report('r', 'a', { cause: 'check_failed' })]);
    fireEvent.click(await screen.findByText(t.admin.reviewRetry));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/review/submit', expect.objectContaining({ body: '{"biographyId":"a"}' })));
  });

  it('rifiuta mandando motivo e passaggi al server, senza scrivere dal browser', async () => {
    open([bio('a')], [
      report('r', 'a', { flagged_passages: [{ text: 'frase', section_key: 'freeflow', reason: 'Dati di un minore', level: 3 }] }),
    ]);
    fireEvent.click(await screen.findByLabelText(t.admin.reviewExpand));
    fireEvent.click(screen.getByText(t.admin.reviewRejectPassage));
    fireEvent.click(screen.getByText(t.admin.reviewReject));
    fireEvent.change(screen.getByLabelText(t.admin.reviewReasonLabel), { target: { value: 'Togli il cognome del vicino' } });
    fireEvent.click(screen.getByText(t.admin.reviewConfirmReject));
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith('a', 'reject', {
        note: 'Togli il cognome del vicino',
        rejectedPassages: [{ section_key: 'freeflow', ai_reason: 'Dati di un minore' }],
      })
    );
    await waitFor(() => expect(screen.queryByText('Vita a')).toBeNull());
    expect((state.db as FakeDb).log.filter((l) => l.table === 'moderation_reports')).toEqual([]);
  });

  it('una biografia congelata si riconosce, e il rifiuto del server ne spiega il motivo', async () => {
    action.mockImplementation(async (_id: string, name: string) => {
      if (name === 'approve') throw new AdminBiographyActionError('frozen', 'frozen');
      return { notified: true };
    });
    open([bio('a', { is_frozen: true })], [report('r', 'a', { cause: 'check_failed' })]);
    expect(await screen.findByText(t.admin.bioStatusFrozen)).toBeTruthy();
    fireEvent.click(screen.getByText(t.admin.reviewApprove));
    await waitFor(() => expect(toastError).toHaveBeenCalledWith(t.admin.moderationFrozen));
    expect(screen.getByText('Vita a')).toBeTruthy();
  });

  it('se l’email all’autore non parte, lo dice', async () => {
    action.mockResolvedValue({ notified: false });
    open([bio('a')], [report('r', 'a', { cause: 'check_failed' })]);
    fireEvent.click(await screen.findByText(t.admin.reviewApprove));
    await waitFor(() => expect(toastError).toHaveBeenCalledWith(t.admin.reviewNotifyError));
  });
});
