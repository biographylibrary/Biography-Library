import {
  VOICE_CLIPS_MAX,
  VOICE_CLIP_MIN_RECORDING_SECONDS,
  VOICE_UPLOAD_MAX_BYTES,
  type VoiceClipsState,
} from '@/lib/voice-clips';

/** Chiave della persona → serve ancora un brano? Letto una volta per apertura dell'app. */
let wanted: { userId: string; value: Promise<boolean> } | null = null;

export function forgetVoiceClipsState(): void {
  wanted = null;
}

export async function voiceRequest(
  accessToken: string,
  init: RequestInit = {},
  query = ''
): Promise<VoiceClipsState | null> {
  try {
    const res = await fetch(`/api/voice${query}`, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${accessToken}` },
    });
    return res.ok ? ((await res.json()) as VoiceClipsState) : null;
  } catch {
    return null;
  }
}

/**
 * Dopo un racconto trascritto, offre l'inizio della registrazione al server, solo se la persona
 * ha firmato il consenso e i brani non bastano ancora. Non disturba mai chi racconta.
 */
export async function offerVoiceClip(params: {
  userId: string | undefined;
  accessToken: string | undefined;
  recording: Blob;
  seconds: number;
}): Promise<void> {
  const { userId, accessToken, recording, seconds } = params;
  if (!userId || !accessToken || seconds < VOICE_CLIP_MIN_RECORDING_SECONDS) return;
  if (wanted?.userId !== userId) {
    wanted = {
      userId,
      value: voiceRequest(accessToken).then(
        (state) => Boolean(state?.consent) && (state?.clips.length ?? 0) < VOICE_CLIPS_MAX
      ),
    };
  }
  if (!(await wanted.value)) return;
  await voiceRequest(accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: recording.slice(0, VOICE_UPLOAD_MAX_BYTES),
  });
  forgetVoiceClipsState();
}
