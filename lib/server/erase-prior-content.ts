import { eraseNotice, versionToErase, type StoredVersion } from '@/lib/erase-prior-content';
import { buildIndexJson, type ArchiveVersionEntry } from '@/lib/archive-package';
import { BIOGRAPHY_FILES, biographyFilePath, type BiographyFileKind } from '@/lib/biography-files';
import { CLEARED_FILE_COLUMNS } from '@/lib/server/publication-text';
import { writeModerationMessage } from '@/lib/server/moderation-register';
import type { AnyClient } from '@/lib/server/service-client';
import { listFiles } from '@/lib/server/user-files';
import { toCanonical } from '@/lib/um-id';

export async function erasePriorContent(
  svc: AnyClient,
  biographyId: string,
  reason: 'data_protection'
): Promise<{ removed: string[]; version: number | null }> {
  if (reason !== 'data_protection') {
    throw new Error('erasePriorContent only runs for data_protection');
  }

  const { data: bio, error: bioError } = await svc
    .from('biographies')
    .select('id, um_id, user_id, record_language_tag')
    .eq('id', biographyId)
    .maybeSingle();
  if (bioError || !bio) throw new Error(bioError?.message || 'Biography not found');

  const { data: report } = await svc
    .from('moderation_reports')
    .select('id, assigned_to, reporter_id')
    .eq('biography_id', biographyId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!report?.id) throw new Error('No moderation report to record the erasure');

  const senderId = (report.assigned_to as string | null) || (bio.user_id as string);
  const removed: string[] = [];

  const { data: versionRows } = await svc
    .from('archive_package_versions')
    .select('version_number, generated_at, manifest_sha256, reason, status')
    .eq('biography_id', biographyId);

  const versions = (versionRows ?? []) as {
    version_number: number;
    generated_at: string;
    manifest_sha256: string;
    reason: ArchiveVersionEntry['reason'];
    status: StoredVersion['status'];
  }[];
  const target = versionToErase(
    versions.map((row) => ({ version: row.version_number, status: row.status }))
  );

  if (target != null && bio.um_id) {
    const canonical = toCanonical(bio.um_id as string);
    const prefix = `${canonical}/v${target}`;
    const keys = await listFiles(svc, { bucket: 'archive', path: prefix });
    if (keys.length > 0) {
      const { error } = await svc.storage.from('archive').remove(keys);
      if (error) throw new Error(error.message);
    }
    const entries: ArchiveVersionEntry[] = versions.map((row) => ({
      version: row.version_number,
      generated_at: row.generated_at,
      manifest_sha256: row.manifest_sha256,
      reason: row.version_number === target ? 'data_protection' : row.reason,
      status: row.version_number === target ? 'destroyed' : row.status,
    }));
    const index = buildIndexJson(canonical, entries);
    const { error: indexErr } = await svc.storage.from('archive').upload(
      `${canonical}/index.json`,
      Buffer.from(index, 'utf8'),
      { contentType: 'application/json', upsert: true }
    );
    if (indexErr) throw new Error(indexErr.message);
    const { error: rowErr } = await svc
      .from('archive_package_versions')
      .update({ status: 'destroyed', reason: 'data_protection' })
      .eq('biography_id', biographyId)
      .eq('version_number', target);
    if (rowErr) throw new Error(rowErr.message);
    removed.push(`archive/v${target}`);
  }

  const { error: legacyErr } = await svc
    .from('biographies')
    .update({ content_html_legacy: null })
    .eq('id', biographyId);
  if (legacyErr) throw new Error(legacyErr.message);
  removed.push('content_html_legacy');

  const exportKeys = (Object.keys(BIOGRAPHY_FILES) as BiographyFileKind[]).map((kind) =>
    biographyFilePath(biographyId, kind)
  );
  const { error: exportErr } = await svc.storage.from('biography-exports').remove(exportKeys);
  if (exportErr) throw new Error(exportErr.message);
  const { error: urlErr } = await svc
    .from('biographies')
    .update(CLEARED_FILE_COLUMNS)
    .eq('id', biographyId);
  if (urlErr) throw new Error(urlErr.message);
  removed.push('export_pdf');

  const { error: chunkErr } = await svc.from('biography_chunks').delete().eq('biography_id', biographyId);
  if (chunkErr) throw new Error(chunkErr.message);
  removed.push('biography_chunks');

  const lang = ((bio.record_language_tag as string | null) || 'en')
    .split('-')[0]
    .toLowerCase();
  await writeModerationMessage(svc, {
    reportId: report.id as string,
    senderId,
    recipientId: report.reporter_id as string | null,
    message: eraseNotice(lang, removed),
  });

  return { removed, version: target };
}
