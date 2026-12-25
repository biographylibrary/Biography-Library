'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { type BiographyContent } from '@/lib/editor-constants';
import { generateBiographyPDF, checkBiographyPdfReadiness, type BiographyData } from '@/lib/pdf-export';
import { biographyFileHref, fetchBiographyFileUrl } from '@/lib/biography-files';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { FileDown, Loader as Loader2, Lock, Archive, Flag } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { ReportBiographyModal } from '@/components/editor/ReportBiographyModal';
import { useToast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';
import { logger } from '@/lib/logger';
import { memorialSubjectName } from '@/lib/biography-display';
import { isWithinProvisionalWindow } from '@/lib/provisional-window';
import { BiographySectionBody } from '@/components/biography/BiographySectionBody';
import { BiographyContentRightsNotice } from '@/components/biography/BiographyContentRightsNotice';
import { BiographyLanguageBadges } from '@/components/biography/BiographyLanguageBadges';
import { BiographyViewGallery } from '@/components/biography/BiographyViewGallery';
import { BookParts } from '@/components/biography/BookParts';
import { PermanentIdentifier } from '@/components/biography/PermanentIdentifier';
import { PioneerBadge } from '@/components/biography/PioneerBadge';
import { ReadInSwitcher } from '@/components/view/read-in-switcher';
import type { BookPart } from '@/lib/book-parts';
import { formatDateWithUmYear } from '@/lib/um';
import { resolveRecordLanguageTag } from '@/lib/record-language';
import { isPdfScriptCovered } from '@/lib/pdf/covered-scripts';
import { textLanguageLabels } from '@/lib/text-languages';
import {
  BIOGRAPHY_PDF_SELECT,
  BIOGRAPHY_VIEW_SELECT,
  PUBLIC_VIEW_SELECT,
} from '@/lib/biography-view-select';

interface BiographyViewData {
  id: string;
  title: string;
  subject_name?: string | null;
  biography_type?: 'autobiography' | 'memorial' | null;
  author_name: string;
  um_id?: string | null;
  content: BiographyContent;
  visibility: string;
  status: string;
  /** Solo ramo autenticato / RPC share-token; mai nel select anonimo pubblico. */
  share_token?: string | null;
  created_at: string;
  published_at: string | null;
  provisional_until?: string | null;
  is_pioneer?: boolean;
  is_frozen: boolean | null;
  frozen_at: string | null;
  export_txt_url: string | null;
  export_docx_url: string | null;
  frozen_reason?: string | null;
  listing_cover_url?: string | null;
  record_language_tag?: string | null;
  record_script?: string | null;
  record_direction?: string | null;
  translation_of?: string | null;
  final_pdf_url?: string | null;
  biography_mode?: 'sections' | 'freeflow' | null;
  content_freeflow?: string | null;
}

interface SectionWithDate {
  key: string;
  title: string;
  text: string;
  sectionCreatedAt: string | null;
}

type ViewError = 'not-found' | 'private' | 'invalid-token' | null;

function shouldRenderFreeflowBody(
  bio: BiographyViewData,
  sectionCount: number
): boolean {
  if (bio.biography_mode === 'freeflow') return true;
  return !!bio.content_freeflow?.trim() && sectionCount === 0;
}

/** La richiesta di supabase-js parte solo se qualcuno ne attende l'esito. */
function countView(biographyId: string): void {
  void supabase.rpc('increment_view_count', { biography_uuid: biographyId }).then(({ error }) => {
    if (error) logger.error('View count failed', { feature: 'view-count', reason: error.message });
  });
}

async function fetchCoverPhotoUrl(
  biographyId: string,
  shareToken: string | null
): Promise<string | null> {
  try {
    const url = new URL(
      `/api/biography/${biographyId}/cover-photo`,
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
    );
    if (shareToken) url.searchParams.set('shareToken', shareToken);
    const { data: sessionData } = await supabase.auth.getSession();
    const headers: Record<string, string> = {};
    const token = sessionData.session?.access_token;
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) return null;
    const body = (await res.json()) as { url?: string | null };
    return typeof body.url === 'string' && body.url.trim() ? body.url : null;
  } catch {
    return null;
  }
}

function formatDate(dateStr: string, locale?: string): string {
  return new Date(dateStr).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function interpolate(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce(
    (acc, [key, value]) => acc.replace(new RegExp(`\\{${key}\\}`, 'g'), value),
    template
  );
}

export default function BiographyViewPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t, language: uiLanguage } = useTranslation();
  const id = params.id as string;
  const token = searchParams.get('token');

  const { toast } = useToast();
  const [biography, setBiography] = useState<BiographyViewData | null>(null);
  const [orderedSections, setOrderedSections] = useState<SectionWithDate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ViewError>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loadedViaShareToken, setLoadedViaShareToken] = useState(false);
  const reportAutoOpenedRef = useRef(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfReady, setPdfReady] = useState<boolean | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
  const [resolvedBiographyId, setResolvedBiographyId] = useState<string | null>(null);
  const [bookFront, setBookFront] = useState<BookPart[]>([]);
  const [bookBack, setBookBack] = useState<BookPart[]>([]);

  const showRightsNotice =
    !!biography &&
    ((biography.visibility === 'public' && biography.status === 'published') || loadedViaShareToken);

  const fileHref = (kind: 'pdf' | 'txt' | 'docx', storedUrl: string | null | undefined) =>
    biography?.status === 'published'
      ? biographyFileHref(biography.id, kind, storedUrl, loadedViaShareToken ? token : null)
      : null;
  const pdfHref = fileHref('pdf', biography?.final_pdf_url);
  const txtHref = fileHref('txt', biography?.export_txt_url);
  const docxHref = fileHref('docx', biography?.export_docx_url);
  const hasServerPdf = pdfHref !== null;
  /** Chi apre una biografia non pubblica senza link con codice deve farsi riconoscere. */
  const filesNeedSession = biography?.visibility !== 'public' && !loadedViaShareToken;

  const sectionTitlePack = t.sectionTitles;
  const textTag = resolveRecordLanguageTag(biography);
  const textLabels = textLanguageLabels(textTag, uiLanguage);

  useEffect(() => {
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    const resolveId = async (): Promise<string | null> => {
      if (UUID_RE.test(id)) return id;
      const { data } = await supabase
        .from('biographies')
        .select('id')
        .eq('slug', id)
        .maybeSingle();
      return data?.id ?? null;
    };

    const load = async () => {
      setIsLoading(true);
      setLoadedViaShareToken(false);
      setIsOwner(false);

      const resolvedId = await resolveId();
      if (!resolvedId) {
        setError('not-found');
        setIsLoading(false);
        return;
      }
      setResolvedBiographyId(resolvedId);

      let data: BiographyViewData | null = null;
      let loadError: ViewError = null;
      let tokenSectionTimestamps: Record<string, string> | null = null;
      let viaToken = false;

      if (token) {
        const tokenQuery = await supabase.rpc('get_biography_by_share_token', {
          p_biography_id: resolvedId,
          p_token: token,
        });

        if (!tokenQuery.error && tokenQuery.data && tokenQuery.data.length > 0) {
          const rows = tokenQuery.data as Array<
            BiographyViewData & { section_name: string | null; section_created_at: string | null }
          >;
          data = { ...rows[0], export_txt_url: null, export_docx_url: null } as BiographyViewData;
          viaToken = true;
          tokenSectionTimestamps = {};
          for (const row of rows) {
            if (row.section_name && row.section_created_at) {
              tokenSectionTimestamps[row.section_name] = row.section_created_at;
            }
          }
          data.record_language_tag = resolveRecordLanguageTag(rows[0]);
          if (data.status === 'published') {
            countView(data.translation_of || resolvedId);
          }
        } else {
          loadError = 'invalid-token';
        }
      } else {
        const publicQuery = await supabase
          .from('biographies')
          .select(PUBLIC_VIEW_SELECT)
          .eq('id', resolvedId)
          .eq('visibility', 'public')
          .eq('status', 'published')
          .maybeSingle();

        if (!publicQuery.error && publicQuery.data) {
          data = publicQuery.data as BiographyViewData;
          countView(data.translation_of || resolvedId);
        } else {
          const { data: authData } = await supabase.auth.getSession();
          if (authData.session) {
            const privilegedQuery = await supabase
              .from('biographies')
              .select(BIOGRAPHY_VIEW_SELECT)
              .eq('id', resolvedId)
              .maybeSingle();

            if (!privilegedQuery.error && privilegedQuery.data) {
              data = privilegedQuery.data as BiographyViewData;
              if (data.status === 'published' && data.visibility === 'public') {
                countView(data.translation_of || resolvedId);
              }
            } else {
              loadError = 'not-found';
            }
          } else {
            loadError = 'not-found';
          }
        }
      }

      if (!data) {
        logger.error('Biography view load failed', {
          feature: 'share-link',
          hasShareToken: !!token,
          route: typeof window !== 'undefined' ? window.location.pathname : null,
          reason: loadError,
        });
        setError(loadError ?? 'not-found');
        setIsLoading(false);
        return;
      }

      if (data.translation_of) {
        const { data: original } = await supabase
          .from('biographies')
          .select('is_pioneer')
          .eq('id', data.translation_of)
          .maybeSingle();
        if (original && (original as { is_pioneer?: boolean }).is_pioneer === true) {
          data.is_pioneer = true;
        }
      }

      setBiography(data);
      setLoadedViaShareToken(viaToken);

      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData.session;
      if (session && !(data.status === 'published' && data.final_pdf_url?.trim())) {
        // Senza il PDF del server lo può creare solo l'autore, che legge tutte le parti del libro.
        const { data: own } = await supabase
          .from('biographies')
          .select('id')
          .eq('id', resolvedId)
          .eq('user_id', session.user.id)
          .maybeSingle();
        setIsOwner(!!own);
        if (own && data.translation_of) {
          // Edizione: la cover via rotta server (RLS client non legge biography_media).
          // Non segnalare «copertina mancante» solo per le policy.
          void (async () => {
            const readiness = await checkBiographyPdfReadiness(resolvedId);
            const coverUrl = await fetchCoverPhotoUrl(resolvedId, token);
            const issues: typeof readiness.issues = readiness.issues.filter(
              (i) => i !== 'missing-cover' && i !== 'cover-unreachable'
            );
            if (!coverUrl) issues.push('missing-cover');
            setPdfReady(issues.length === 0);
          })();
        } else if (own) {
          checkBiographyPdfReadiness(resolvedId).then((result) => {
            setPdfReady(result.ok);
          });
        }
      }

      const listing =
        data.status === 'published'
          ? biographyFileHref(resolvedId, 'cover', data.listing_cover_url, viaToken ? token : null)
          : null;
      void (async () => {
        let cover = listing;
        if (listing && !viaToken && data.visibility !== 'public') {
          cover = session ? await fetchBiographyFileUrl(listing, session.access_token) : null;
        }
        setCoverImageUrl(cover ?? (await fetchCoverPhotoUrl(resolvedId, token)));
      })();

      const sectionTimestamps: Record<string, string> = tokenSectionTimestamps ?? {};

      if (!tokenSectionTimestamps && Object.keys(sectionTimestamps).length === 0) {
        const { data: sectionRows } = await supabase
          .from('biography_sections')
          .select('section_key, created_at')
          .eq('biography_id', resolvedId);
        for (const row of sectionRows ?? []) {
          const key = (row as { section_key?: string | null }).section_key;
          const createdAt = (row as { created_at?: string | null }).created_at;
          if (key && createdAt) {
            sectionTimestamps[key] = createdAt;
          }
        }
      }

      const content = data.content as BiographyContent;
      const sections: SectionWithDate[] = Object.entries(content)
        .filter(([, sectionData]) => sectionData?.text?.trim())
        .map(([key, sectionData]) => ({
          key,
          title: key,
          text: sectionData.text,
          sectionCreatedAt: sectionTimestamps[key] ?? null,
        }))
        .sort((a, b) => {
          if (a.sectionCreatedAt && b.sectionCreatedAt) {
            return new Date(a.sectionCreatedAt).getTime() - new Date(b.sectionCreatedAt).getTime();
          }
          if (a.sectionCreatedAt) return -1;
          if (b.sectionCreatedAt) return 1;
          return 0;
        });

      setOrderedSections(sections);
      setIsLoading(false);
    };

    load();
  }, [id, token]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setCurrentUserId(data.session?.user?.id ?? null);
    });
  }, []);

  useEffect(() => {
    if (!resolvedBiographyId || !biography) {
      setBookFront([]);
      setBookBack([]);
      return;
    }
    let cancelled = false;
    const loadParts = async () => {
      try {
        const qs =
          loadedViaShareToken && token
            ? `?shareToken=${encodeURIComponent(token)}`
            : '';
        const headers: Record<string, string> = {};
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token;
        if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
        const res = await fetch(
          `/api/biography/${encodeURIComponent(resolvedBiographyId)}/book-parts${qs}`,
          { headers }
        );
        if (!res.ok) {
          if (!cancelled) {
            setBookFront([]);
            setBookBack([]);
          }
          return;
        }
        const data = (await res.json()) as { front?: BookPart[]; back?: BookPart[] };
        if (!cancelled) {
          setBookFront(data.front ?? []);
          setBookBack(data.back ?? []);
        }
      } catch (err) {
        logger.warn('Book parts load failed', {
          feature: 'book-parts',
          biographyId: resolvedBiographyId,
          error: err instanceof Error ? err.message : String(err),
        });
        if (!cancelled) {
          setBookFront([]);
          setBookBack([]);
        }
      }
    };
    void loadParts();
    return () => {
      cancelled = true;
    };
  }, [resolvedBiographyId, biography, loadedViaShareToken, token]);

  useEffect(() => {
    if (
      !isLoading &&
      biography &&
      searchParams.get('action') === 'report' &&
      currentUserId &&
      !reportAutoOpenedRef.current
    ) {
      reportAutoOpenedRef.current = true;
      setReportOpen(true);
    }
  }, [isLoading, biography, searchParams, currentUserId]);

  const getErrorMessage = (err: ViewError) => {
    switch (err) {
      case 'not-found':
        return t.view.notFoundOrDenied;
      case 'private':
        return t.view.biographyPrivate;
      case 'invalid-token':
        return t.view.tokenMissing;
      default:
        return t.view.notAvailable;
    }
  };

  /** Il racconto intero: la pagina ne carica solo la parte che mostra. */
  const loadBiographyExportData = async (): Promise<BiographyData> => {
    const { data, error: loadError } = await supabase
      .from('biographies')
      .select(BIOGRAPHY_PDF_SELECT)
      .eq('id', biography!.id)
      .maybeSingle();
    if (loadError || !data) throw new Error('BIOGRAPHY_UNAVAILABLE');
    return data as unknown as BiographyData;
  };

  const openFile = async (event: MouseEvent, href: string) => {
    if (!filesNeedSession) return;
    event.preventDefault();
    const { data } = await supabase.auth.getSession();
    const url = data.session ? await fetchBiographyFileUrl(href, data.session.access_token).catch(() => null) : null;
    if (url) window.location.assign(url);
    else toast({ title: t.toast.requestFailed, variant: 'destructive' });
  };

  const handleExportPDF = async () => {
    if (!biography || pdfLoading || hasServerPdf) return;
    setPdfLoading(true);
    try {
      let readiness = await checkBiographyPdfReadiness(biography.id, true);
      if (biography.translation_of) {
        // Stesso allineamento del load: niente falso «manca la copertina» per le policy.
        const coverUrl = await fetchCoverPhotoUrl(biography.id, token);
        const issues: typeof readiness.issues = readiness.issues.filter(
          (i) => i !== 'missing-cover' && i !== 'cover-unreachable'
        );
        if (!coverUrl) issues.push('missing-cover');
        readiness = { ok: issues.length === 0, issues };
      }
      if (!readiness.ok) {
        setPdfReady(false);
        const hasCoverIssue =
          readiness.issues.includes('missing-cover') ||
          readiness.issues.includes('cover-unreachable');
        const coverMsg = biography.translation_of
          ? t.translate.coverMissingOnOriginal
          : t.exportDialog.noCoverPhotoWarning;
        toast({
          title: hasCoverIssue ? coverMsg : t.exportDialog.exportError,
          variant: 'destructive',
        });
        return;
      }
      setPdfReady(true);
      await generateBiographyPDF(
        await loadBiographyExportData(),
        undefined,
        undefined,
        null,
        biography.record_language_tag ?? undefined
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      const coverMsg = biography.translation_of
        ? t.translate.coverMissingOnOriginal
        : t.exportDialog.noCoverPhotoWarning;
      const msg =
        message === 'MISSING_COVER_PHOTO' || message === 'MISSING_BIOGRAPHY_ID'
          ? coverMsg
          : message === 'FONT_LOAD_FAILED'
            ? t.exportDialog.fontLoadError
            : t.exportDialog.exportError;
      toast({ title: msg, variant: 'destructive' });
    } finally {
      setPdfLoading(false);
    }
  };

  const handleReportClick = () => {
    if (currentUserId) {
      setReportOpen(true);
    } else {
      const back = new URLSearchParams(token ? { token, action: 'report' } : { action: 'report' });
      const returnTo = `/biography/${id}/view?${back.toString()}`;
      router.push(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    }
  };

  const handleReportOpenChange = (open: boolean) => {
    setReportOpen(open);
    if (!open && searchParams.get('action') === 'report') {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('action');
      const newUrl = params.toString()
        ? `/biography/${id}/view?${params.toString()}`
        : `/biography/${id}/view`;
      router.replace(newUrl);
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !biography) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 p-4">
        <Lock className="h-12 w-12 text-muted-foreground" />
        <h1 className="text-2xl">{t.view.accessDenied}</h1>
        <p className="text-muted-foreground text-center max-w-md">
          {error ? getErrorMessage(error) : t.view.notAvailable}
        </p>
        <Button variant="outline" onClick={() => router.push('/')}>
          {t.view.returnHome}
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-background">
      <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo height={40} />
            <h1 className="text-lg font-serif truncate max-w-[300px] sm:max-w-none">
              {biography.title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {pdfHref ? (
              <Button variant="outline" size="sm" asChild className="gap-2">
                <a href={pdfHref} target="_blank" rel="noopener noreferrer" onClick={(e) => void openFile(e, pdfHref)}>
                  <FileDown className="h-4 w-4" />
                  <span className="hidden sm:inline">{t.view.downloadPdf}</span>
                </a>
              </Button>
            ) : isOwner && isPdfScriptCovered(biography.record_script) ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportPDF}
                disabled={pdfLoading || pdfReady === false}
                className="gap-2"
                title={
                  pdfReady === false
                    ? biography.translation_of
                      ? t.translate.coverMissingOnOriginal
                      : t.exportDialog.noCoverPhotoWarning
                    : undefined
                }
              >
                {pdfLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileDown className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">{t.view.downloadPdf}</span>
              </Button>
            ) : null}
            {txtHref && (
              <Button variant="outline" size="sm" asChild className="gap-2">
                <a href={txtHref} onClick={(e) => void openFile(e, txtHref)}>
                  <FileDown className="h-4 w-4" />
                  <span className="hidden sm:inline">{t.view.downloadTxt}</span>
                </a>
              </Button>
            )}
            {docxHref && (
              <Button variant="outline" size="sm" asChild className="gap-2">
                <a href={docxHref} onClick={(e) => void openFile(e, docxHref)}>
                  <FileDown className="h-4 w-4" />
                  <span className="hidden sm:inline">{t.view.downloadDocx}</span>
                </a>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReportClick}
              className="gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <Flag className="h-4 w-4" />
              <span className="hidden sm:inline">{t.view.reportButton}</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        className="max-w-4xl mx-auto px-4 sm:px-6 py-8"
        lang={textTag}
        dir={biography.record_direction === 'rtl' ? 'rtl' : 'ltr'}
      >
        {coverImageUrl && (
          <div className="mb-10">
            <div
              className="w-[min(240px,42vw)] overflow-hidden"
              style={{ aspectRatio: '176 / 250' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImageUrl}
                alt=""
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        )}

        {isWithinProvisionalWindow(biography.provisional_until) && (
          <div className="notice tone-warning mb-4 text-sm px-4 py-2.5">
            {t.view.provisionalMark}
          </div>
        )}

        {biography.is_frozen && (
          <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground bg-muted/40 border border-border rounded-lg px-4 py-2.5">
            <Archive className="h-4 w-4 shrink-0" />
            <span>
              {biography.frozen_reason === 'deadline' ? t.completion.pausedNotice : t.view.archivedBanner}
            </span>
          </div>
        )}

        <article className="max-w-none">
          <div className="mb-12 pb-8 border-b border-border">
            {biography.is_pioneer && (
              <div className="mb-4">
                <PioneerBadge label={t.publicBiographies.pioneer} />
                <p className="mt-2 text-sm text-muted-foreground">{t.view.pioneerNote}</p>
              </div>
            )}
            <h1 className="text-4xl font-serif mb-2">
              {biography.biography_type === 'memorial'
                ? memorialSubjectName(biography.subject_name, biography.title)
                : biography.title}
            </h1>
            <p className="text-xl text-muted-foreground">
              {biography.biography_type === 'memorial'
                ? `${t.view.writtenBy} ${biography.author_name}`
                : `${t.view.by} ${biography.author_name}`}
            </p>
            {biography.published_at && (
              <p className="text-sm text-muted-foreground mt-1">
                {t.view.publishedOn}{' '}
                {(() => {
                  try {
                    const iso = new Date(biography.published_at).toISOString().slice(0, 10);
                    return formatDateWithUmYear(iso, uiLanguage, 'day', t.umId.yearWord);
                  } catch {
                    return formatDate(biography.published_at, uiLanguage);
                  }
                })()}
              </p>
            )}
            {biography.um_id && (
              <PermanentIdentifier
                umId={biography.um_id}
                label={t.umId.label}
                copyLabel={t.share.copy}
                copiedLabel={t.share.copied}
              />
            )}
            <div className="mt-3">
              <p className="mb-2 text-sm text-muted-foreground">
                {t.textLanguage.label}: {textLabels.inUi} — {textLabels.own}
              </p>
              <BiographyLanguageBadges
                originalLanguage={textTag}
                isOriginal={!biography.translation_of}
                size="md"
              />
              {!loadedViaShareToken &&
                biography.status === 'published' &&
                biography.visibility === 'public' && (
                  <ReadInSwitcher
                    biographyId={biography.id}
                    translationOf={biography.translation_of ?? null}
                    title={biography.title}
                    subjectName={biography.subject_name}
                    recordLanguageTag={textTag}
                  />
                )}
            {!hasServerPdf && !isPdfScriptCovered(biography.record_script) && (
              <p className="mt-3 text-sm text-muted-foreground">{t.textLanguage.pdfUnavailableBody}</p>
            )}
            </div>
            {hasServerPdf && (
              <p className="text-xs text-muted-foreground mt-2">
                {interpolate(t.view.pdfOriginalLanguage, {
                  language: textLabels.inUi,
                })}
              </p>
            )}

            {resolvedBiographyId && (
              <BiographyViewGallery
                biographyId={resolvedBiographyId}
                shareToken={loadedViaShareToken ? token : null}
              />
            )}

            {biography.status === 'published' &&
              !biography.export_txt_url &&
              !biography.export_docx_url && (
                <p className="text-sm text-muted-foreground mt-3">
                  {t.view.downloadsUnavailable}
                </p>
              )}
          </div>

          <BookParts position="front" parts={bookFront} languageTag={textTag} />

          {shouldRenderFreeflowBody(biography, orderedSections.length) &&
          biography.content_freeflow?.trim() ? (
            <section className="mb-12">
              <BiographySectionBody text={biography.content_freeflow} />
            </section>
          ) : (
            orderedSections.map((section) => {
              const sectionTitle =
                sectionTitlePack[section.key as keyof typeof sectionTitlePack] || section.key;
              const sectionText = section.text;

              return (
                <section key={section.key} className="mb-12">
                  <div className="flex items-baseline justify-between gap-4 mb-6">
                    <h2 className="text-2xl font-serif text-primary">
                      {sectionTitle}
                    </h2>
                    {section.sectionCreatedAt && (
                      <span className="shrink-0 text-xs text-muted-foreground border border-border rounded-full px-2.5 py-0.5 whitespace-nowrap">
                        {t.view.publishedOn} {formatDate(section.sectionCreatedAt)}
                      </span>
                    )}
                  </div>
                  <BiographySectionBody text={sectionText} />
                </section>
              );
            })
          )}

          <BookParts position="back" parts={bookBack} languageTag={textTag} />
        </article>

        <footer className="mt-16 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          {showRightsNotice && <BiographyContentRightsNotice />}
          <p className={showRightsNotice ? 'mt-6' : undefined}>{t.view.preservingStories}</p>
        </footer>
      </main>

      <ReportBiographyModal
        biographyId={biography.id}
        open={reportOpen}
        onOpenChange={handleReportOpenChange}
        onSuccess={() => toast({ title: t.view.reportSuccess })}
      />
      <Toaster />
    </div>
  );
}
