/** @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { translations } from '@/lib/i18n/translations';

const t = translations.it;

type Row = Record<string, unknown>;
type Reply = { data: unknown; error: { message: string } | null };

/** Il minimo di Supabase che serve alla pagina: legge e scrive una sola riga di `biographies`. */
const db = vi.hoisted(() => ({
  row: null as Record<string, unknown> | null,
  readError: null as { message: string } | null,
  /** Che cosa risponde la prossima scrittura; senza, la riga si aggiorna davvero. */
  onUpdate: null as null | ((fields: Record<string, unknown>) => Promise<unknown> | unknown),
  updates: [] as Record<string, unknown>[],
  aiPreference: null as null | Promise<unknown>,
}));

function query(table: string) {
  let update: Row | null = null;
  const filters: Array<[string, unknown]> = [];
  const run = async (): Promise<Reply> => {
    if (table === 'profiles') return ((await db.aiPreference) as Reply) ?? { data: { ai_features_enabled: false }, error: null };
    if (table !== 'biographies') return { data: null, error: null };
    if (!update) return { data: db.row && { ...db.row }, error: db.readError };
    db.updates.push(update);
    const answer = await db.onUpdate?.(update);
    if (answer) return answer as Reply;
    if (!db.row || filters.some(([column, value]) => db.row![column] !== value)) return { data: [], error: null };
    db.row = { ...db.row, ...update, updated_at: `v${db.updates.length + 1}` };
    return { data: [{ ...db.row }], error: null };
  };
  const builder: Record<string, unknown> = {
    update: (fields: Row) => ((update = fields), builder),
    eq: (column: string, value: unknown) => (filters.push([column, value]), builder),
    then: (resolve: (r: Reply) => unknown, reject: (e: unknown) => unknown) => run().then(resolve, reject),
  };
  for (const name of ['select', 'in', 'order', 'limit', 'maybeSingle']) builder[name] = () => builder;
  return builder;
}
vi.mock('@/lib/supabase', () => ({ supabase: { from: (table: string) => query(table) } }));

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
vi.mock('sonner', () => ({ toast }));
const user = { id: 'u1', email: 'elena@example.test', user_metadata: {} };
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ user, session: { access_token: 'x' }, loading: false }) }));
const router = { push: vi.fn(), replace: vi.fn() };
vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useParams: () => ({ id: 'b1' }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t: translations.it, language: 'it' }) }));
vi.mock('@/components/onboarding/OnboardingGateProvider', () => ({
  useOnboardingGate: () => ({ onboardingState: null, refreshOnboarding: vi.fn() }),
}));
vi.mock('@/hooks/use-analysis-job', () => ({ useAnalysisJob: () => ({ job: null, watch: vi.fn() }) }));
const fetchAuthorModerationStatus = vi.hoisted(() => vi.fn());
vi.mock('@/lib/client/moderation-status', () => ({ fetchAuthorModerationStatus }));
const postBiographyAction = vi.hoisted(() => vi.fn());
vi.mock('@/lib/editor/biography-api', () => ({ postBiographyAction }));

/** I componenti non contano: si guarda che cosa la pagina passa loro e che cosa fa quando rispondono. */
const props = vi.hoisted(() => ({}) as Record<string, any>);
const stub = vi.hoisted(() => (name: string) => (given: { children?: React.ReactNode }) => {
  props[name] = given;
  return given.children ?? null;
});
vi.mock('@/components/echo/EchoShell', () => ({ EchoShell: stub('echo') }));
vi.mock('@/components/editor/section-sidebar', () => ({ SectionSidebar: stub('sidebar') }));
vi.mock('@/components/echo/GuidedSectionWorkspace', () => ({ GuidedSectionWorkspace: stub('sheet') }));
vi.mock('@/components/editor/FinalVersionEditor', () => ({ FinalVersionEditor: stub('final') }));
vi.mock('@/components/editor/VisibilityDialog', () => ({ VisibilityDialog: stub('visibility') }));
vi.mock('@/components/editor/ReviewPublicationDialog', () => ({ ReviewPublicationDialog: stub('review') }));
vi.mock('@/components/editor/ReportDeadlineBanner', () => ({ ReportDeadlineBanner: stub('deadline') }));
vi.mock('@/components/editor/AuthorCheckNotice', () => ({ AuthorCheckNotice: stub('authorCheck') }));
vi.mock('@/components/export/AdvancedExportDialog', () => ({ AdvancedExportDialog: stub('export') }));
vi.mock('@/components/editor/GlobalNotesPanel', () => ({ GlobalNotesPanel: stub('notes') }));
vi.mock('@/components/editor/BookStructureDialog', () => ({ BookStructureDialog: stub('book') }));
vi.mock('@/components/editor/PermanenceDialog', () => ({ PermanenceDialog: stub('permanence') }));
vi.mock('@/components/editor/PhotoGalleryDialog', () => ({ PhotoGalleryDialog: stub('photos') }));
vi.mock('@/components/editor/import-text-dialog', () => ({ ImportTextDialog: stub('import') }));
vi.mock('@/components/editor/translate-dialog', () => ({ TranslateDialog: stub('translate') }));
vi.mock('@/components/editor/TextLanguageDialog', () => ({ TextLanguageDialog: stub('language') }));
vi.mock('@/components/editor/SubmitForReviewDialog', () => ({ SubmitForReviewDialog: stub('submit') }));
vi.mock('@/components/editor/ai-suggestions-panel', () => ({ AiSuggestionsDialog: stub('ai') }));
vi.mock('@/components/onboarding/OnboardingTourProvider', () => ({ OnboardingTourProvider: stub('tour') }));
vi.mock('@/components/dashboard/ChapterCooldownBanner', () => ({ ChapterCooldownBanner: stub('cooldown') }));

import BiographyEditorPage from '@/app/biography/[id]/edit/page';

const bio = (fields: Row = {}): Row => ({
  id: 'b1',
  title: 'La mia storia',
  author_name: '',
  slug: null,
  content: {},
  content_freeflow: 'Primo paragrafo.',
  final_version: null,
  biography_mode: 'freeflow',
  biography_type: 'autobiography',
  visibility: 'private',
  rights_statement_uri: 'https://creativecommons.org/licenses/by-sa/4.0/',
  status: 'draft',
  is_frozen: false,
  stories_rev: 0,
  updated_at: 'v1',
  created_at: '2026-01-01',
  ...fields,
});

async function openEditor(fields?: Row) {
  db.row = bio(fields);
  render(<BiographyEditorPage />);
  await waitFor(() => expect(props.sidebar).toBeTruthy());
}

beforeEach(() => {
  Object.assign(db, { row: null, readError: null, onUpdate: null, updates: [], aiPreference: null });
  for (const key of Object.keys(props)) delete props[key];
  vi.clearAllMocks();
  fetchAuthorModerationStatus.mockResolvedValue(null);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('apertura', () => {
  it('non scrive niente: né nome dedotto dall’e-mail, né indirizzo', async () => {
    await openEditor();
    await act(async () => window.dispatchEvent(new Event('pagehide')));
    expect(db.updates).toEqual([]);
    expect(props.sidebar).toMatchObject({ saveStatus: 'saved', authorName: '', title: 'La mia storia' });
  });

  it('una vecchia biografia a capitoli si apre come un foglio solo e si salva così', async () => {
    await openEditor({ biography_mode: 'sections', content_freeflow: '', content: { childhood: { text: 'Sono nata al mare.' } } });
    expect(props.sheet.sectionText).toContain('Sono nata al mare.');
    expect(props.sidebar.saveStatus).toBe('unsaved');
    await act(async () => props.deadline.onBeforeResubmit());
    expect(db.updates).toHaveLength(1);
    expect(db.updates[0]).toMatchObject({ biography_mode: 'freeflow' });
    expect(db.updates[0].content_freeflow).toContain('Sono nata al mare.');
    expect(db.updates[0]).not.toHaveProperty('content');
  });

  it('una rete assente non è una biografia inesistente: si riprova', async () => {
    db.readError = { message: 'Failed to fetch' };
    render(<BiographyEditorPage />);
    expect((await screen.findByRole('alert')).textContent).toBe(t.editor.loadFailed);
    expect(screen.queryByText(t.biography.notFound)).toBeNull();

    db.readError = null;
    db.row = bio();
    fireEvent.click(screen.getByText(t.errors.tryAgain));
    await waitFor(() => expect(props.sheet?.sectionText).toBe('Primo paragrafo.'));
  });

  it('una biografia che non c’è si dice non trovata', async () => {
    render(<BiographyEditorPage />);
    expect(await screen.findByText(t.biography.notFound)).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('aspetta di sapere se Echo è acceso prima di montare l’editor', async () => {
    let answer: (value: unknown) => void = () => {};
    db.aiPreference = new Promise((resolve) => (answer = resolve));
    db.row = bio();
    render(<BiographyEditorPage />);
    await act(async () => {});
    expect(props.echo).toBeUndefined();
    await act(async () => answer({ data: { ai_features_enabled: true }, error: null }));
    await waitFor(() => expect(props.echo.biographyId).toBe('b1'));
  });

  it.each(['draft', 'revision_requested'])('mostra che cosa ha chiesto il revisore (%s)', async (status) => {
    fetchAuthorModerationStatus.mockResolvedValue({
      passages: [{ section_key: 'freeflow', ai_reason: 'Manca il consenso.' }],
      note: 'Togli il nome.',
    });
    await openEditor({ status });
    expect(await screen.findByText(/Manca il consenso/)).toBeTruthy();
    expect(screen.getByText(/Togli il nome/)).toBeTruthy();
  });
});

describe('sola lettura', () => {
  it.each([
    ['pubblicata', { status: 'published', final_version: 'Testo.' }],
    ['in revisione', { status: 'under_review' }],
    ['bloccata', { status: 'draft', is_frozen: true }],
  ])('%s: non risulta mai da salvare', async (_name, fields) => {
    // Anche se il foglio salvato è ancora quello a capitoli.
    await openEditor({ ...fields, biography_mode: 'sections' });
    await act(async () => {
      props.sidebar.onTitleChange('Altro titolo');
      props.sidebar.onAuthorNameChange('Altro nome');
      props.sidebar.onAddChapter();
      window.dispatchEvent(new Event('pagehide'));
    });
    expect(props.sidebar).toMatchObject({ saveStatus: 'saved', title: 'La mia storia', authorName: '' });
    expect(toast.info).toHaveBeenCalledTimes(3);
    expect(db.updates).toEqual([]);
  });
});

describe('visibilità', () => {
  const change = (value: string) => act(async () => props.visibility.onVisibilityChange(value));

  it('si salva da sola, anche a testo bloccato, e si conferma dopo la scrittura', async () => {
    await openEditor({ status: 'published', final_version: 'Testo.' });
    let answer: (value: unknown) => void = () => {};
    db.onUpdate = () => new Promise((resolve) => (answer = resolve));
    await change('link-only');
    expect(db.updates).toEqual([{ visibility: 'link-only' }]);
    expect(toast.success).not.toHaveBeenCalled();
    expect(props.visibility.visibility).toBe('private');

    // Finché la prima non è confermata non ne parte un'altra.
    await change('public');
    expect(db.updates).toHaveLength(1);

    await act(async () => answer({ data: [{ id: 'b1' }], error: null }));
    expect(toast.success).toHaveBeenCalledWith(`${t.biography.privacyLabel}: ${t.dashboard.family}`);
    expect(props.visibility.visibility).toBe('link-only');
  });

  it.each([
    ['rifiutata', { data: null, error: { message: 'permission denied' } }],
    ['senza righe aggiornate', { data: [], error: null }],
  ])('%s: resta quella di prima e lo dice', async (_name, answer) => {
    await openEditor();
    db.onUpdate = () => answer;
    await change('link-only');
    expect(props.visibility.visibility).toBe('private');
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith(t.editor.visibilityUnchanged);
  });

  it('anche con la scelta della licenza', async () => {
    await openEditor({ rights_statement_uri: null });
    await change('public');
    expect(props.visibility.licenseView).toBe('initial');
    db.onUpdate = () => ({ data: [], error: null });
    await act(async () => props.visibility.onLicenseConfirm('https://creativecommons.org/licenses/by-sa/4.0/'));
    expect(props.visibility).toMatchObject({ visibility: 'private', licenseView: 'initial' });
    expect(toast.error).toHaveBeenCalledWith(t.editor.visibilityUnchanged);
  });
});

describe('azioni', () => {
  const final = { status: 'pdf_draft', final_version: 'Testo.', content_freeflow: 'Testo.', pdf_draft_iteration: 1 };

  it('l’approvazione parte solo quando l’ultima modifica è arrivata', async () => {
    await openEditor(final);
    const order: string[] = [];
    db.onUpdate = async () => void order.push('salvato');
    postBiographyAction.mockImplementation(async () => (order.push('approvato'), { ok: true, status: 202, jobId: 'j1' }));
    await act(async () => {
      props.final.onContentChange('Testo corretto.');
      await props.review.onApproveFinalPdf();
    });
    await waitFor(() => expect(props.review.biographyStatus).toBe('locked_pending_screening'));
    expect(order).toEqual(['salvato', 'approvato']);
    expect(db.row).toMatchObject({ final_version: 'Testo corretto.', content_freeflow: 'Testo corretto.' });
  });

  it('se il salvataggio non riesce l’approvazione non parte', async () => {
    await openEditor(final);
    db.onUpdate = () => ({ data: null, error: { message: 'offline' } });
    await act(async () => {
      props.final.onContentChange('Testo corretto.');
      await props.review.onApproveFinalPdf();
    });
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(t.toast.requestFailed));
    expect(postBiographyAction).not.toHaveBeenCalled();
  });

  it('un rifiuto si dice nella lingua dell’autore e la pagina segue lo stato del server', async () => {
    await openEditor(final);
    postBiographyAction.mockImplementation(async () => {
      db.row = { ...db.row, status: 'under_review', ai_screening_status: 'ai_error' };
      return { ok: false, status: 500, error: 'server_error', message: 'Could not start screening' };
    });
    await act(async () => props.review.onApproveFinalPdf());
    await waitFor(() => expect(props.review.biographyStatus).toBe('under_review'));
    expect(toast.error).toHaveBeenCalledWith(t.toast.requestFailed);
    expect(screen.getByText(t.editor.screeningUnavailable)).toBeTruthy();
  });

  it('il testo finale nasce dal foglio arrivato sul server, con le ultime modifiche', async () => {
    await openEditor();
    await act(async () => {
      props.sheet.onSectionTextChange('Primo paragrafo corretto.');
      await props.review.onPrepareFreeflowFinal();
    });
    await waitFor(() => expect(props.final?.content).toBe('Primo paragrafo corretto.'));
    expect(db.row).toMatchObject({ status: 'final_version', final_version: 'Primo paragrafo corretto.' });
    expect(toast.success).toHaveBeenCalledWith(t.editor.finalTextPrepared);
  });
});

describe('proposta di Echo', () => {
  it('entra nel foglio senza cancellare ciò che si è scritto intanto', async () => {
    await openEditor();
    await act(async () => {
      props.echo.onDraftApplying();
      props.sheet.onSectionTextChange('Primo paragrafo.\n\nScritto mentre Echo lavorava.');
      db.row = { ...db.row, content_freeflow: 'Primo paragrafo riscritto da Echo.', updated_at: 'echo' };
      await props.echo.onDraftApplied('freeflow', { text: 'riscritto da Echo' });
      props.echo.onDraftApplyFinished();
    });
    expect(props.sheet.sectionText).toContain('riscritto da Echo');
    expect(props.sheet.sectionText).toContain('Scritto mentre Echo lavorava.');
    expect(props.sidebar.saveStatus).toBe('unsaved');
    expect(props.sheet.undoLastChange).toBeTruthy();
  });

  it('se la rilettura fallisce non si dichiara salvato', async () => {
    await openEditor();
    db.readError = { message: 'offline' };
    await act(async () => {
      props.echo.onDraftApplying();
      await props.echo.onDraftApplied('freeflow');
      props.echo.onDraftApplyFinished();
    });
    expect(props.sidebar.saveStatus).toBe('unsaved');
  });
});
