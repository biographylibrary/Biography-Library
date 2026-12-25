import { NextRequest, NextResponse } from 'next/server';
import { BIOGRAPHY_FILES, biographyFilePath, EXPORTS_BUCKET, type BiographyFileKind } from '@/lib/biography-files';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';

export const dynamic = 'force-dynamic';

/**
 * Elimina una biografia o una traduzione, anche già pubblicata. La riga la toglie la sessione
 * dell'autore, così valgono le regole del database; i file definitivi, suoi e delle traduzioni
 * eliminate insieme all'originale, li può togliere solo il server.
 */
export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const svc = buildServiceClient();
  const { data: editions, error: editionsError } = await svc
    .from('biographies')
    .select('id')
    .eq('translation_of', id);
  if (editionsError) return NextResponse.json({ error: 'Delete failed' }, { status: 500 });

  const { data: deleted, error } = await auth.anonClient
    .from('biographies')
    .delete()
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const ids = [id, ...((editions ?? []) as { id: string }[]).map((edition) => edition.id)];
  const paths = ids.flatMap((biographyId) =>
    (Object.keys(BIOGRAPHY_FILES) as BiographyFileKind[]).map((kind) => biographyFilePath(biographyId, kind))
  );
  const { error: filesError } = await svc.storage.from(EXPORTS_BUCKET).remove(paths);
  if (filesError) console.error('[api/biography] files not removed', paths, filesError.message);
  return NextResponse.json({ ok: true });
}
