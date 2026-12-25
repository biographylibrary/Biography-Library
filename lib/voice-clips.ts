/** Brani di voce conservati solo con consenso scritto: pochi, brevi, mai usati dall'app. */
export const VOICE_CLIP_SECONDS = 36;
export const VOICE_CLIPS_MAX = 5;
/** Sotto questa durata non si ricava un brano utile. */
export const VOICE_CLIP_MIN_RECORDING_SECONDS = 25;
/** Basta l'inizio della registrazione, e il server davanti all'app rifiuta richieste oltre 1 MB. */
export const VOICE_UPLOAD_MAX_BYTES = 700 * 1024;

export interface VoiceClip {
  id: string;
  seconds: number;
  createdAt: string;
  url: string | null;
}

export interface VoiceClipsState {
  consent: { signedName: string; grantedAt: string; text: string } | null;
  clips: VoiceClip[];
}
