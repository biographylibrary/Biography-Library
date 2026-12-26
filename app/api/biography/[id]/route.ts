import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/server/onboarding-api-auth';
import { buildServiceClient } from '@/lib/server/service-client';
import { collectBiographyFiles, removeStoredFiles, type StoredFiles } from '@/lib/server/user-files';

export const dynamic = 'force-dynamic';

const failed = (where: string, message: string) => {
  console.error(`[api/biography] ${where}`, message);
  return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
};

/**
 * Elimina una biografia o una traduzione, anche già pubblicata. La riga la toglie la sessione
 * dell'autore, così valgono le regole del database. Foto, file definitivi e copie d'archivio, anche
 * delle traduzioni eliminate insieme all'originale, li toglie il server a eliminazione avvenuta.
 */
export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const auth = await getAuthenticatedUser(req);
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const svc = buildServiceClient();
  const { data: own, error: ownError } = await svc
    .from('biographies')
    .select('id, user_id, um_id, translation_of')
    .eq('user_id', auth.user.id);
  if (ownError) return failed('read', ownError.message);
  const rows = ((own ?? []) as { id: string; user_id: string; um_id: string | null; translation_of: string | null }[])
    .filter((row) => row.id === id || row.translation_of === id);

  let files: StoredFiles;
  try {
    files = await collectBiographyFiles(svc, rows);
  } catch (err) {
    return failed('files', err instanceof Error ? err.message : 'unknown');
  }

  const { data: deleted, error } = await auth.anonClient
    .from('biographies')
    .delete()
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .select('id')
    .maybeSingle();
  if (error) return failed('delete', error.message);
  if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  await removeStoredFiles(svc, files);
  return NextResponse.json({ ok: true });
}
