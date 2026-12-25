/**
 * Logica UI sugli esiti dello screening (stessa di prima del blocco async).
 * Estratta per non duplicarla tra invio e approvazione PDF.
 */

export type ScreeningDetail =
  | 'flagged'
  | 'ai_error'
  | 'parse_error'
  | 'text_changed'
  | 'incomplete'
  | 'photos_unchecked';

export type ScreeningJobOutcome =
  | { result: 'published'; screeningStatus?: string; isRescreen?: boolean }
  | { result: 'held_for_original'; screeningStatus?: string; isRescreen?: boolean }
  | { result: 'author_check'; returnedTo: 'draft' | 'final_version'; isRescreen?: boolean }
  | {
      result: 'under_review';
      message?: string;
      isRescreen?: boolean;
      screeningDetail?: ScreeningDetail;
      flagCount?: number;
    };

export type AiScreeningUi =
  | 'passed'
  | 'flagged'
  | 'pending'
  | 'ai_error'
  | 'parse_error'
  | null;

export function normalizeScreeningOutcome(raw: unknown): ScreeningJobOutcome | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (o.result === 'published' || o.result === 'held_for_original') {
    return {
      result: o.result,
      screeningStatus: typeof o.screeningStatus === 'string' ? o.screeningStatus : undefined,
      isRescreen: o.isRescreen === true,
    };
  }
  if (o.result === 'author_check') {
    return {
      result: 'author_check',
      returnedTo: o.returnedTo === 'final_version' ? 'final_version' : 'draft',
      isRescreen: o.isRescreen === true,
    };
  }
  if (o.result === 'under_review') {
    const d = o.screeningDetail;
    const detail: ScreeningDetail | undefined =
      d === 'flagged' ||
      d === 'ai_error' ||
      d === 'parse_error' ||
      d === 'text_changed' ||
      d === 'incomplete' ||
      d === 'photos_unchecked'
        ? d
        : undefined;
    return {
      result: 'under_review',
      message: typeof o.message === 'string' ? o.message : undefined,
      isRescreen: o.isRescreen === true,
      screeningDetail: detail,
      flagCount: typeof o.flagCount === 'number' ? o.flagCount : undefined,
    };
  }
  return null;
}

/** Esito di lavoro failed/interrupted → come ai_error. */
export function outcomeFromFailedJob(): ScreeningJobOutcome {
  return { result: 'under_review', screeningDetail: 'ai_error', isRescreen: false };
}

export type SubmitOutcomeEffects = {
  biographyStatus: 'published' | 'under_review' | 'locked_pending_screening' | 'final_version' | 'draft';
  aiScreeningResult: AiScreeningUi;
  toast?: { type: 'error' | 'info'; key: 'text_changed' | 'incomplete' | 'held_for_original' | 'author_check' };
};

export function applySubmitOutcome(outcome: ScreeningJobOutcome): SubmitOutcomeEffects {
  if (outcome.result === 'held_for_original') {
    return {
      biographyStatus: 'final_version',
      aiScreeningResult: null,
      toast: { type: 'info', key: 'held_for_original' },
    };
  }
  if (outcome.result === 'author_check') {
    return {
      biographyStatus: outcome.returnedTo,
      aiScreeningResult: null,
      toast: { type: 'info', key: 'author_check' },
    };
  }
  if (outcome.result === 'published') {
    return { biographyStatus: 'published', aiScreeningResult: 'passed' };
  }
  const d = outcome.screeningDetail;
  if (d === 'ai_error' || d === 'parse_error') {
    return { biographyStatus: 'under_review', aiScreeningResult: d };
  }
  // «Riprova analisi» vale anche quando il controllo non ha potuto vedere tutte le foto.
  if (d === 'photos_unchecked') return { biographyStatus: 'under_review', aiScreeningResult: 'ai_error' };
  if (d === 'text_changed') {
    return {
      biographyStatus: 'under_review',
      aiScreeningResult: 'pending',
      toast: { type: 'error', key: 'text_changed' },
    };
  }
  if (d === 'incomplete') {
    return {
      biographyStatus: 'under_review',
      aiScreeningResult: 'pending',
      toast: { type: 'info', key: 'incomplete' },
    };
  }
  return { biographyStatus: 'under_review', aiScreeningResult: 'flagged' };
}

export type ApproveOutcomeEffects = SubmitOutcomeEffects & {
  ai_screening_status: string | null;
  loadFlaggedPassages: boolean;
};

export function applyApproveOutcome(outcome: ScreeningJobOutcome): ApproveOutcomeEffects {
  if (outcome.result === 'held_for_original') {
    return {
      biographyStatus: 'final_version',
      aiScreeningResult: null,
      ai_screening_status: null,
      loadFlaggedPassages: false,
      toast: { type: 'info', key: 'held_for_original' },
    };
  }
  if (outcome.result === 'author_check') {
    return { ...applySubmitOutcome(outcome), ai_screening_status: null, loadFlaggedPassages: false };
  }
  if (outcome.result === 'published') {
    return {
      biographyStatus: 'published',
      aiScreeningResult: 'passed',
      ai_screening_status: 'passed',
      loadFlaggedPassages: false,
    };
  }
  const d = outcome.screeningDetail;
  if (d === 'ai_error' || d === 'parse_error') {
    return {
      biographyStatus: 'under_review',
      aiScreeningResult: d,
      ai_screening_status: d,
      loadFlaggedPassages: false,
    };
  }
  if (d === 'photos_unchecked') {
    return {
      biographyStatus: 'under_review',
      aiScreeningResult: 'ai_error',
      ai_screening_status: 'ai_error',
      loadFlaggedPassages: false,
    };
  }
  if (d === 'text_changed' || d === 'incomplete') {
    return {
      biographyStatus: 'under_review',
      aiScreeningResult: 'pending',
      ai_screening_status: 'pending',
      loadFlaggedPassages: false,
      toast:
        d === 'text_changed'
          ? { type: 'error', key: 'text_changed' }
          : { type: 'info', key: 'incomplete' },
    };
  }
  return {
    biographyStatus: 'under_review',
    aiScreeningResult: 'flagged',
    ai_screening_status: 'flagged',
    loadFlaggedPassages: true,
  };
}

/** Campi che la pubblicazione scrive in riga e che l'editor deve riprendere senza ricaricare. */
export type PublishedBiographyFields = {
  published_at?: string | null;
  last_chapter_published_at?: string | null;
  next_chapter_available_at?: string | null;
  chapters_count?: number | null;
  final_pdf_url?: string | null;
  listing_cover_url?: string | null;
};

export function mergePublishedBiographyFields<T extends PublishedBiographyFields>(
  prev: T,
  row: PublishedBiographyFields
): T {
  return {
    ...prev,
    published_at: row.published_at ?? prev.published_at,
    last_chapter_published_at: row.last_chapter_published_at ?? prev.last_chapter_published_at,
    next_chapter_available_at: row.next_chapter_available_at ?? prev.next_chapter_available_at,
    chapters_count: row.chapters_count ?? prev.chapters_count,
    final_pdf_url: row.final_pdf_url ?? prev.final_pdf_url,
    listing_cover_url: row.listing_cover_url ?? prev.listing_cover_url,
  };
}
