export const baseOf = (language: string) => language.split('-')[0].toLowerCase();

/**
 * Solo una voce installata sul dispositivo, perché alcune voci dei browser mandano il testo
 * al loro produttore; `null` se non ce n'è nella lingua giusta.
 */
export function localVoice(language: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  return (
    window.speechSynthesis
      .getVoices()
      .find((voice) => voice.localService && voice.lang.toLowerCase().startsWith(baseOf(language))) ?? null
  );
}
