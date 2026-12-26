import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AUDIO_FORMATS, ffmpeg } from '@/lib/server/audio-import';
import type { AnyClient } from '@/lib/server/service-client';
import { VOICE_CLIPS_MAX, VOICE_CLIP_SECONDS, type VoiceClipsState } from '@/lib/voice-clips';

const BUCKET = 'voice-clips';
/** Solo per le pagine aperte prima di `readVoiceClip`, che usano ancora l'indirizzo firmato. */
const LISTEN_SECONDS = 600;
const RATE = 8000;

function check(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

export async function readVoiceClips(svc: AnyClient, userId: string): Promise<VoiceClipsState> {
  const [consent, clips] = await Promise.all([
    svc.from('voice_consents').select('signed_name, granted_at, consent_text').eq('user_id', userId).maybeSingle(),
    svc.from('voice_clips').select('id, seconds, created_at, storage_path').eq('user_id', userId).order('created_at'),
  ]);
  check(consent.error);
  check(clips.error);
  if (!consent.data) return { consent: null, clips: [] };
  const rows = clips.data ?? [];
  const { data: signed } = rows.length
    ? await svc.storage.from(BUCKET).createSignedUrls(rows.map((row) => row.storage_path), LISTEN_SECONDS)
    : { data: [] };
  return {
    consent: {
      signedName: consent.data.signed_name,
      grantedAt: consent.data.granted_at,
      text: consent.data.consent_text,
    },
    clips: rows.map((row, i) => ({
      id: row.id,
      seconds: Number(row.seconds),
      createdAt: row.created_at,
      url: signed?.[i]?.signedUrl ?? null,
    })),
  };
}

export async function grantVoiceConsent(
  svc: AnyClient,
  userId: string,
  signedName: string,
  text: string
): Promise<void> {
  const { error } = await svc
    .from('voice_consents')
    .upsert({ user_id: userId, signed_name: signedName, consent_text: text, granted_at: new Date().toISOString() });
  check(error);
}

/** Prima i file, poi le righe: se qualcosa va storto a metà, si può riprovare senza lasciare voci in giro. */
async function removeFiles(svc: AnyClient, userId: string): Promise<void> {
  const { data, error } = await svc.storage.from(BUCKET).list(userId, { limit: 100 });
  check(error);
  if (!data?.length) return;
  check((await svc.storage.from(BUCKET).remove(data.map((file) => `${userId}/${file.name}`))).error);
}

/** Ritiro del consenso: spariscono file, brani e consenso. */
export async function revokeVoiceConsent(svc: AnyClient, userId: string): Promise<void> {
  // Tolto prima il consenso, un brano che sta arrivando non può più essere registrato.
  check((await svc.from('voice_consents').delete().eq('user_id', userId)).error);
  await removeFiles(svc, userId);
}

/** Percorso del file, solo se il brano è di questa persona. */
async function clipPath(svc: AnyClient, userId: string, clipId: string): Promise<string | null> {
  const { data, error } = await svc
    .from('voice_clips')
    .select('storage_path')
    .eq('id', clipId)
    .eq('user_id', userId)
    .maybeSingle();
  check(error);
  return data?.storage_path ?? null;
}

/** Il brano da riascoltare. Passa di qui perché la pagina riproduce solo audio del proprio sito. */
export async function readVoiceClip(svc: AnyClient, userId: string, clipId: string): Promise<Blob | null> {
  const path = await clipPath(svc, userId, clipId);
  if (!path) return null;
  const { data, error } = await svc.storage.from(BUCKET).download(path);
  check(error);
  return data;
}

export async function deleteVoiceClip(svc: AnyClient, userId: string, clipId: string): Promise<boolean> {
  const path = await clipPath(svc, userId, clipId);
  if (!path) return false;
  check((await svc.storage.from(BUCKET).remove([path])).error);
  check((await svc.from('voice_clips').delete().eq('id', clipId).eq('user_id', userId)).error);
  return true;
}

/** Taglia un brano dall'inizio della registrazione, senza dati sul dispositivo o sul luogo. */
export async function cutVoiceClip(recording: Buffer): Promise<{ data: Buffer; seconds: number }> {
  const dir = await mkdtemp(join(tmpdir(), 'bl-voice-'));
  try {
    const source = join(dir, 'source');
    const target = join(dir, 'clip.ogg');
    await writeFile(source, recording, { mode: 0o600 });
    let bytes = 0;
    // I primi secondi sono spesso silenzio o «è acceso?».
    const window = ['-map', '0:a:0', '-ss', '3', '-t', String(VOICE_CLIP_SECONDS), '-ac', '1'];
    await ffmpeg(
      [
        '-protocol_whitelist', 'file', '-format_whitelist', AUDIO_FORMATS, '-i', source,
        ...window, '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '48k', target,
        ...window, '-ar', String(RATE), '-f', 's16le', 'pipe:1',
      ],
      (chunk) => {
        bytes += chunk.length;
      }
    );
    return { data: await readFile(target), seconds: Math.round((bytes / 2 / RATE) * 10) / 10 };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Conserva un brano se c'è il consenso e c'è ancora posto. Restituisce se l'ha conservato. */
export async function keepVoiceClip(svc: AnyClient, userId: string, recording: Buffer): Promise<boolean> {
  const { data: consent, error } = await svc
    .from('voice_consents')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();
  check(error);
  if (!consent) return false;
  const { count, error: countError } = await svc
    .from('voice_clips')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId);
  check(countError);
  if ((count ?? 0) >= VOICE_CLIPS_MAX) return false;

  const clip = await cutVoiceClip(recording);
  if (clip.seconds < 10) return false;
  const path = `${userId}/${randomUUID()}.ogg`;
  check((await svc.storage.from(BUCKET).upload(path, clip.data, { contentType: 'audio/ogg' })).error);
  // La riga dipende dal consenso: se nel frattempo è stato ritirato, fallisce e il file si toglie.
  const { error: insertError } = await svc
    .from('voice_clips')
    .insert({ user_id: userId, storage_path: path, seconds: clip.seconds });
  if (insertError) {
    await svc.storage.from(BUCKET).remove([path]);
    return false;
  }
  return true;
}
