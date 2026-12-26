/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReportDeadlineBanner } from '@/components/editor/ReportDeadlineBanner';
import { translations } from '@/lib/i18n/translations';

const t = translations.it;
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
const moderation = vi.hoisted(() => ({ info: null as null | { canAppeal: boolean; appealPending: boolean; documentNeeded?: boolean } }));
vi.mock('@/lib/client/moderation-status', () => ({ fetchAuthorModerationStatus: async () => moderation.info }));
const postBiographyAction = vi.hoisted(() => vi.fn());
vi.mock('@/lib/editor/biography-api', () => ({ postBiographyAction }));

const onResubmitted = vi.fn();
const resubmit = (onBeforeResubmit: () => Promise<unknown>) => {
  render(
    <ReportDeadlineBanner
      biographyId="b1"
      status="revision_requested"
      onBeforeResubmit={onBeforeResubmit}
      onResubmitted={onResubmitted}
    />
  );
  fireEvent.click(screen.getByText(t.editor.moderation.resubmit));
};

beforeEach(() => {
  vi.clearAllMocks();
  moderation.info = null;
});
afterEach(cleanup);

describe('rimandare in revisione', () => {
  it('se il testo non si salva lo dice, e non manda la versione vecchia', async () => {
    resubmit(async () => {
      throw new Error('not_saved');
    });
    expect(await screen.findByText(t.toast.requestFailed)).toBeTruthy();
    expect(postBiographyAction).not.toHaveBeenCalled();
    expect(onResubmitted).not.toHaveBeenCalled();
    expect((screen.getByText(t.editor.moderation.resubmit) as HTMLButtonElement).disabled).toBe(false);
  });

  it('salvato il testo, la manda', async () => {
    postBiographyAction.mockResolvedValue({ ok: true, status: 200 });
    resubmit(async () => undefined);
    expect(await screen.findByText(t.editor.moderation.sent)).toBeTruthy();
    expect(postBiographyAction).toHaveBeenCalledWith('/api/moderation/resubmit', { biographyId: 'b1' });
    expect(onResubmitted).toHaveBeenCalledTimes(1);
  });

  it('spiega perché non può partire, senza darla per inviata', async () => {
    postBiographyAction.mockResolvedValue({ ok: false, status: 409, error: 'original_not_published' });
    resubmit(async () => undefined);
    expect(await screen.findByText(t.textLanguage.originalNotPublished)).toBeTruthy();
    expect(onResubmitted).not.toHaveBeenCalled();
  });
});

describe('ricorso', () => {
  const appeal = async (response: { ok: boolean; status: number; error?: string }) => {
    moderation.info = { canAppeal: true, appealPending: false };
    postBiographyAction.mockResolvedValue(response);
    render(<ReportDeadlineBanner biographyId="b1" status="removed" />);
    fireEvent.change(await screen.findByLabelText(t.editor.moderation.reason), { target: { value: 'perché' } });
    fireEvent.click(screen.getByText(t.editor.moderation.appeal));
  };

  it('già presentato: risulta in esame', async () => {
    await appeal({ ok: false, status: 409, error: 'Appeal already filed' });
    expect(await screen.findByText(t.editor.moderation.pending)).toBeTruthy();
    expect(screen.queryByText(t.toast.requestFailed)).toBeNull();
  });

  it('fuori tempo: lo dice e toglie il modulo', async () => {
    await appeal({ ok: false, status: 400, error: 'appeal_window_closed' });
    expect(await screen.findByText(t.editor.moderation.appealClosed)).toBeTruthy();
    expect(screen.queryByText(t.editor.moderation.appeal)).toBeNull();
  });
});

it.each([
  [true, 'sendDocument', 'underCheck'],
  [false, 'underCheck', 'sendDocument'],
] as const)('sospesa, documento richiesto %s: dice solo ciò che serve', async (documentNeeded, shown, hidden) => {
  moderation.info = { canAppeal: false, appealPending: false, documentNeeded };
  render(<ReportDeadlineBanner biographyId="b1" status="suspended_pending_verification" />);
  expect(await screen.findByText(t.editor.moderation[shown])).toBeTruthy();
  expect(screen.queryByText(t.editor.moderation[hidden])).toBeNull();
});
