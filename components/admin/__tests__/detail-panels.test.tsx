/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';
import type { ModerationReport } from '@/lib/moderation/types';

const t = translations.it;
const user = { id: 'rev' };
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
const fetchMock = vi.fn();
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t, language: 'it' }) }));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user, role: 'reviewer' }) }));
vi.mock('sonner', () => ({ toast }));
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: (...a: unknown[]) => fetchMock(...a) }));

import { BiographyDetailPanel, type AdminBiographyRow } from '@/components/admin/BiographyDetailPanel';
import { ModerationDetailPanel } from '@/components/admin/ModerationDetailPanel';

const report = {
  id: 'r1', biography_id: 'b1', reporter_id: 'lettore', origin: 'in_app', report_type: 'defamation', status: 'in_review',
  assigned_to: 'rev', assigned_moderator_id: 'rev', ai_analysis: {}, created_at: '2026-12-01T00:00:00Z',
  biography_title: 'Vita', biography_status: 'published', biography_author_id: 'autore', moderator_notes: null,
} as unknown as ModerationReport;
const sent = () =>
  fetchMock.mock.calls
    .map(([, init]) => (init?.body ? JSON.parse(init.body) : null))
    .filter((body) => body && body.action !== 'claim_review');

beforeEach(() => {
  toast.success.mockReset();
  toast.error.mockReset();
  fetchMock.mockReset().mockImplementation(async (url: string) =>
    new Response(
      JSON.stringify(
        url.endsWith('/text')
          ? { blocks: [{ key: 'preface', text: 'Era un giorno di pioggia.' }] }
          : { error: null, claimed: true, notified: true }
      )
    )
  );
});
afterEach(cleanup);

it('la decisione manda solo caso, scelta, motivo e stato visto: il resto lo ricava il server', async () => {
  const onClose = vi.fn();
  render(<ModerationDetailPanel report={report} onClose={onClose} onRefresh={vi.fn()} />);
  fireEvent.change(screen.getByPlaceholderText(t.admin.messageToAuthorPlaceholder), { target: { value: 'Togli il cognome' } });
  fireEvent.click(screen.getByText(t.admin.confirmRequestRevision));
  fireEvent.click(await screen.findByText(t.admin.confirmAction));
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(sent()).toEqual([
    { action: 'decide', reportId: 'r1', decision: 'request_edit', expectedStatus: 'published', note: 'Togli il cognome' },
  ]);
});

it('se nel frattempo ha deciso un’altra persona, il pannello resta aperto e lo dice', async () => {
  const onClose = vi.fn();
  fetchMock.mockImplementation(async (_url: string, init: { body: string }) =>
    JSON.parse(init.body).action === 'decide'
      ? new Response(JSON.stringify({ error: null, conflict: true }), { status: 409 })
      : new Response(JSON.stringify({ error: null, claimed: true }))
  );
  render(<ModerationDetailPanel report={report} onClose={onClose} onRefresh={vi.fn()} />);
  fireEvent.click(screen.getByText(t.admin.dismissReportKeepPublished));
  fireEvent.click(await screen.findByText(t.admin.confirmAction));
  await screen.findByText(t.admin.moderationConflictError);
  expect(onClose).not.toHaveBeenCalled();
});

it('il pannello della biografia mostra il testo che legge chi rivede e lo stato con il suo nome', async () => {
  const biography = {
    id: 'b1', title: 'Vita', author_name: 'A', author_id: 'autore', author_email: null, type: 'autobiography',
    status: 'final_version', visibility: 'private', share_token: null, created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z', published_at: null, is_frozen: false, view_count: 0,
  } satisfies AdminBiographyRow;
  render(<BiographyDetailPanel biography={biography} onClose={vi.fn()} onRefresh={vi.fn()} />);
  expect(await screen.findByText('Era un giorno di pioggia.')).toBeTruthy();
  expect(screen.getByText(t.admin.reviewBlocks.preface)).toBeTruthy();
  expect(screen.getByText(t.admin.bioStatusFinalVersion)).toBeTruthy();
});
