/**
 * Lettura ad alta voce con le voci installate sul dispositivo. Il testo di una
 * biografia non deve uscire: alcune voci dei browser lo mandano al loro produttore,
 * quindi si usano solo quelle locali.
 */
const CHUNK_CHARS = 220;

export function localVoice(language: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const base = language.split('-')[0].toLowerCase();
  return (
    window.speechSynthesis
      .getVoices()
      .find((voice) => voice.localService && voice.lang.toLowerCase().startsWith(base)) ?? null
  );
}

/** Frasi brevi: i browser interrompono da soli una lettura troppo lunga. */
export function speechChunks(text: string): string[] {
  const out: string[] = [];
  for (const sentence of text.match(/[^.!?…\n]+[.!?…]*[»”"]?|\n+/g) ?? []) {
    if (!sentence.trim()) continue;
    const last = out[out.length - 1];
    if (last && last.length + sentence.length < CHUNK_CHARS) out[out.length - 1] = `${last} ${sentence.trim()}`;
    else out.push(sentence.trim());
  }
  return out;
}

export function readAloud(text: string, voice: SpeechSynthesisVoice, onEnd: () => void): void {
  const speech = window.speechSynthesis;
  speech.cancel();
  const chunks = speechChunks(text);
  chunks.forEach((chunk, i) => {
    const part = new SpeechSynthesisUtterance(chunk);
    part.voice = voice;
    part.lang = voice.lang;
    part.rate = 0.9;
    if (i === chunks.length - 1) part.onend = onEnd;
    speech.speak(part);
  });
}
