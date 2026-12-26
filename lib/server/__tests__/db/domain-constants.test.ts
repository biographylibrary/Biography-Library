import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import type { AnalysisJobKind, AnalysisJobStatus } from '@/lib/analysis-job-constants';
import type { ArchiveReason, ArchiveVersionStatus } from '@/lib/archive-package';
import type { UserRole } from '@/lib/auth-context';
import type { Biography } from '@/lib/biographies';
import { GALLERY_PHOTO_LAYOUTS } from '@/lib/biography-media-constants';
import type { Language } from '@/lib/i18n/translations';
import type { AppealStatus, ModerationDecision, ReportOrigin, ReportStatus, ReportType } from '@/lib/moderation/types';
import type { ConfidenceCode } from '@/lib/person-events';
import { BIOGRAPHY_STATUS_VALUES } from '@/lib/publication-state';
import type { AccountStatus } from '@/lib/waitlist';
import { createProductionSchema } from './production-schema';

/**
 * Gli stessi elenchi vivono nei tipi TypeScript e nei vincoli CHECK del database vero.
 * `values` obbliga a nominarli tutti: un valore aggiunto al tipo ferma la compilazione qui,
 * uno aggiunto solo in SQL fa fallire il confronto.
 */
const values = <T extends string>(all: Record<T, true>): string[] => Object.keys(all);

const LANGUAGES = values<Language>({ en: true, it: true, fr: true, de: true });
const CONFIDENCE = values<ConfidenceCode>({ certain: true, probable: true, uncertain: true, unknown: true });

const LISTS: Record<string, readonly string[]> = {
  moderation_reports_report_type_check: values<ReportType>({
    level1_content: true, level2_content: true, level3_content: true, user_report: true, living_person: true,
    right_to_oblivion: true, impersonation: true, copyright: true, other: true, illegal_content: true,
    sensitive_personal_data: true, defamation: true,
  }),
  moderation_reports_status_check: values<ReportStatus>({ unassigned: true, assigned: true, in_review: true, decided: true }),
  moderation_reports_origin_check: values<ReportOrigin>({ in_app: true, email_channel: true, screening: true, staff: true }),
  moderation_reports_appeal_status_check: values<AppealStatus>({ pending: true, upheld: true, rejected: true }),
  moderation_reports_decision_check: values<ModerationDecision>({
    publish: true, publish_warning: true, returned: true, removed: true, hide: true, remove: true,
    request_edit: true, no_action: true,
  }),
  archive_package_versions_reason_check: values<ArchiveReason>({
    publication: true, provisional_expired: true, republication: true, data_protection: true, edition_published: true,
  }),
  archive_package_versions_status_check: values<ArchiveVersionStatus>({ stored: true, destroyed: true }),
  analysis_jobs_kind_check: values<AnalysisJobKind>({ screening: true, preprint_check: true }),
  analysis_jobs_status_check: values<AnalysisJobStatus>({ running: true, done: true, failed: true, interrupted: true }),
  profiles_role_check: values<UserRole>({ user: true, reviewer: true, admin: true, super_admin: true }),
  profiles_account_status_check: values<AccountStatus>({ active: true, suspended: true, waitlist: true }),
  profiles_language_check: LANGUAGES,
  reviewer_languages_language_code_check: LANGUAGES,
  person_events_confidence_check: CONFIDENCE,
  person_relations_confidence_check: CONFIDENCE,
  biographies_status_check: BIOGRAPHY_STATUS_VALUES,
  biographies_biography_type_check: values<Biography['biography_type']>({ autobiography: true, memorial: true }),
  biographies_biography_mode_check: values<NonNullable<Biography['biography_mode']>>({ sections: true, freeflow: true }),
  biographies_ai_screening_status_check: values<NonNullable<Biography['ai_screening_status']>>({
    pending: true, passed: true, flagged: true, parse_error: true, ai_error: true,
  }),
  biography_media_layout_check: ['cover', 'cover_a5', ...GALLERY_PHOTO_LAYOUTS],
};

let db: PGlite;
beforeAll(async () => {
  db = await createProductionSchema();
});
afterAll(async () => {
  await db.close();
});

it.each(Object.entries(LISTS))('%s', async (constraint, expected) => {
  const { rows } = await db.query<{ def: string }>(
    `select pg_get_constraintdef(oid) as def from pg_constraint where conname = $1 and connamespace = 'public'::regnamespace`,
    [constraint]
  );
  expect(rows).toHaveLength(1);
  const inSql = Array.from(rows[0].def.matchAll(/'([^']+)'::text/g), (match) => match[1]);
  expect(inSql.sort()).toEqual([...expected].sort());
});
