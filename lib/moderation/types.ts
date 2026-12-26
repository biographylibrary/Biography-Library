export type ReportType =
  | 'level1_content'
  | 'level2_content'
  | 'level3_content'
  | 'user_report'
  | 'living_person'
  | 'right_to_oblivion'
  | 'impersonation'
  | 'copyright'
  | 'other'
  | 'illegal_content'
  | 'sensitive_personal_data'
  | 'defamation';

/** Tipi che un lettore può scegliere, nell'ordine del modulo. */
export const READER_REPORT_TYPES = [
  'level1_content',
  'level2_content',
  'living_person',
  'illegal_content',
  'right_to_oblivion',
  'sensitive_personal_data',
  'defamation',
  'impersonation',
  'copyright',
  'other',
] as const satisfies readonly ReportType[];

/** Segnalazioni arrivate per email: `level2_content` non ha una corsia, e lo staff sceglie un tipo più preciso. */
export const EMAIL_REPORT_TYPES = READER_REPORT_TYPES.filter((type) => type !== 'level2_content');

/** `staff`: rimozione decisa dallo staff senza una segnalazione. */
export type ReportOrigin = 'in_app' | 'email_channel' | 'screening' | 'staff';

export type AppealStatus = 'pending' | 'upheld' | 'rejected';

/** Lane is derived from report_type. Types not named here stay unclassified. */
export type ReportLane = 'immediate' | 'ordinary' | 'level1';

const REPORT_LANES: Partial<Record<ReportType, ReportLane>> = {
  living_person: 'immediate',
  illegal_content: 'immediate',
  right_to_oblivion: 'ordinary',
  sensitive_personal_data: 'ordinary',
  defamation: 'ordinary',
  copyright: 'ordinary',
  other: 'ordinary',
  level1_content: 'level1',
};

export function reportLane(type: ReportType): ReportLane | null {
  return REPORT_LANES[type] ?? null;
}

export type ReportStatus = 'unassigned' | 'assigned' | 'in_review' | 'decided';

export const OPEN_REPORT_STATUSES: readonly ReportStatus[] = ['unassigned', 'assigned', 'in_review'];

/** Anche una segnalazione arrivata per email viene da un lettore, pur senza account. */
export function isReaderReport(report: { reporter_id: string | null; origin: string | null }): boolean {
  return report.reporter_id != null || report.origin === 'in_app' || report.origin === 'email_channel';
}

export type SortOrder = 'newest' | 'oldest';

/** Decisioni che lo staff può prendere oggi. */
export const STAFF_DECISIONS = ['publish', 'publish_warning', 'request_edit', 'removed', 'no_action'] as const;

export type StaffDecision = (typeof STAFF_DECISIONS)[number];

/** `returned`, `hide` e `remove` si leggono ancora nei casi vecchi. */
export type ModerationDecision = StaffDecision | 'returned' | 'hide' | 'remove';

export interface FlaggedPassage {
  text: string;
  reason: string;
  level: number | string;
  section_key?: string | null;
}

export interface AiAnalysis {
  summary?: string;
  flagged_passages?: FlaggedPassage[];
  [key: string]: unknown;
}

export interface RejectedPassage {
  section_key: string;
  ai_reason: string;
}

export interface ModeratorNotes {
  text?: string;
  rejectedPassages?: RejectedPassage[];
  note?: string;
}

export interface ModerationReport {
  id: string;
  biography_id: string;
  reporter_id: string | null;
  reporter_email: string | null;
  reporter_name: string | null;
  origin: ReportOrigin | null;
  appeal_status: AppealStatus | null;
  appeal_submitted_at: string | null;
  appeal_decided_at: string | null;
  appeal_reason: string | null;
  biography_status_before_decision: string | null;
  report_type: ReportType;
  description: string | null;
  status: ReportStatus;
  assigned_to: string | null;
  assigned_moderator_id: string | null;
  assigned_at: string | null;
  ai_analysis: AiAnalysis;
  ai_violation_level: number | null;
  decision: ModerationDecision | null;
  decision_reason: string | null;
  moderator_notes: ModeratorNotes | null;
  decided_by: string | null;
  decided_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  reviewed_by_name: string | null;
  created_at: string;
  updated_at: string;
  biography_title: string | null;
  biography_author: string | null;
  biography_author_id: string | null;
  biography_status: string | null;
}

export interface ModerationFilters {
  status: ReportStatus | 'all' | 'appeal_pending';
  type: ReportType | 'all';
  sort: SortOrder;
}
