import { fetchWithAgentAuth } from '@/lib/auth-token';

/**
 * Lettura ad alta voce con la voce di Echo (Mistral) nelle quattro lingue dell'app.
 * Se il servizio non risponde, o per le altre lingue, si usano le voci installate sul
 * dispositivo: solo quelle locali, perché alcune voci dei browser mandano il testo al
 * loro produttore.
 */
const ECHO_LANGUAGES = ['it', 'en', 'fr', 'de'];
/** La prima parte è breve per cominciare subito; le altre si preparano mentre si ascolta. */
const ECHO_PARTS = [300, 1200, 3000];
/** Frasi brevi: i browser interrompono da soli una lettura troppo lunga. */
const DEVICE_PARTS = [220];

const baseOf = (language: string) => language.split('-')[0].toLowerCase();

function localVoice(language: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  return (
    window.speechSynthesis
      .getVoices()
      .find((voice) => voice.localService && voice.lang.toLowerCase().startsWith(baseOf(language))) ?? null
  );
}

export function canReadAloud(language: string): boolean {
  return ECHO_LANGUAGES.includes(baseOf(language)) || localVoice(language) !== null;
}

/** Divide tra una frase e l'altra; `sizes` è la lunghezza di ogni parte, l'ultima vale per il resto. */
export function speechChunks(text: string, sizes: number[] = DEVICE_PARTS): string[] {
  const out: string[] = [];
  for (const sentence of text.match(/[^.!?…\n]+[.!?…]*[»”"]?|\n+/g) ?? []) {
    if (!sentence.trim()) continue;
    const size = sizes[Math.min(Math.max(out.length - 1, 0), sizes.length - 1)];
    const last = out[out.length - 1];
    if (last && last.length + sentence.length < size) out[out.length - 1] = `${last} ${sentence.trim()}`;
    else out.push(sentence.trim());
  }
  return out;
}

/** Cambia a ogni lettura e a ogni «Ferma»: una lettura superata non deve più parlare. */
let turn = 0;
let audio: HTMLAudioElement | null = null;
let request: AbortController | null = null;
let release: (() => void) | null = null;

export function stopReading(): void {
  turn += 1;
  request?.abort();
  request = null;
  audio?.pause();
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
  release?.();
  release = null;
}

async function echoSpeech(text: string, language: string, signal: AbortSignal): Promise<Blob | null> {
  try {
    const res = await fetchWithAgentAuth('/api/agents/echo/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language: baseOf(language) }),
      signal,
    });
    return res.ok ? await res.blob() : null;
  } catch {
    return null;
  }
}

/** Vero se la parte è stata letta fino in fondo (o fermata), falso se non si può sentire. */
function play(player: HTMLAudioElement, blob: Blob): Promise<boolean> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const done = (heard: boolean) => {
      player.onended = null;
      player.onerror = null;
      release = null;
      URL.revokeObjectURL(url);
      resolve(heard);
    };
    release = () => done(true);
    player.onended = () => done(true);
    player.onerror = () => done(false);
    player.src = url;
    player.play().catch(() => done(false));
  });
}

function speakOnDevice(text: string, voice: SpeechSynthesisVoice): Promise<void> {
  return new Promise((resolve) => {
    release = resolve;
    const parts = speechChunks(text);
    parts.forEach((part, i) => {
      const speech = new SpeechSynthesisUtterance(part);
      speech.voice = voice;
      speech.lang = voice.lang;
      speech.rate = 0.9;
      speech.onerror = () => resolve();
      if (i === parts.length - 1) speech.onend = () => resolve();
      window.speechSynthesis.speak(speech);
    });
  });
}

/** Un attimo di silenzio, riprodotto al tocco: senza, Safari blocca l'audio che arriva dopo. */
const SILENCE =
  'data:audio/wav;base64,UklGRkMDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YR8DAACA' +
  'gICA'.repeat(266);

export interface ReadingCallbacks {
  /** La voce comincia a sentirsi. */
  onStart: () => void;
  /** Lettura finita; `heard` è falso se non c'era modo di farla sentire. Non arriva dopo `stopReading`. */
  onEnd: (heard: boolean) => void;
}

/** Da chiamare direttamente dal tocco dell'utente. */
export async function readAloud(
  text: string,
  language: string,
  { onStart, onEnd }: ReadingCallbacks
): Promise<void> {
  stopReading();
  const mine = turn;
  const abort = new AbortController();
  request = abort;
  let rest = text;

  if (ECHO_LANGUAGES.includes(baseOf(language))) {
    const player = (audio ??= new Audio());
    player.src = SILENCE;
    player.play().catch(() => {});
    const parts = speechChunks(text, ECHO_PARTS);
    let next: Promise<Blob | null> | null = parts.length ? echoSpeech(parts[0], language, abort.signal) : null;
    let read = 0;
    while (next) {
      const blob: Blob | null = await next;
      if (mine !== turn) return;
      if (!blob) break;
      next = read + 1 < parts.length ? echoSpeech(parts[read + 1], language, abort.signal) : null;
      if (read === 0) onStart();
      const heard = await play(player, blob);
      if (mine !== turn) return;
      if (!heard) break;
      read += 1;
    }
    if (read === parts.length) return onEnd(true);
    rest = parts.slice(read).join(' ');
  }

  const voice = localVoice(language);
  if (!voice) return onEnd(false);
  onStart();
  await speakOnDevice(rest, voice);
  if (mine === turn) onEnd(true);
}
