/** Codici di lingua che Infomaniak Whisper accetta (documentazione letta il 23 dicembre 2026). */
const WHISPER_LANGUAGES = new Set(
  (
    'af am ar as az ba be bg bn bo br bs ca cs cy da de el en es et eu fa fi fo fr gl gu ha haw he hi ' +
    'hr ht hu hy id is it ja jw ka kk km kn ko la lb ln lo lt lv mg mi mk ml mn mr ms mt my ne nl nn ' +
    'no oc pa pl ps pt ro ru sa sd si sk sl sn so sq sr su sv sw ta te tg th tk tl tr tt uk ur uz vi ' +
    'yi yo yue zh'
  ).split(' ')
);

/** Stessa lingua, codice diverso in Whisper. */
const WHISPER_ALIASES: Record<string, string> = { nb: 'no', jv: 'jw' };

export function echoTtsModel(): string {
  return process.env.ECHO_TTS_MODEL?.trim() || 'voxtral-mini-tts-2603';
}

/**
 * Lingua da indicare a Whisper, a partire dalla lingua del testo della biografia
 * (mai da quella dell'interfaccia: con una lingua sbagliata Whisper traduce invece
 * di trascrivere). `null` = non indicarla e lasciare che Whisper la riconosca:
 * lingua non ancora nota, o che Whisper non conosce (per esempio napoletano).
 */
export function whisperLanguageForTag(languageTag: string | null | undefined): string | null {
  const base = (languageTag ?? '').trim().toLowerCase().split(/[-_]/)[0];
  const code = WHISPER_ALIASES[base] ?? base;
  return WHISPER_LANGUAGES.has(code) ? code : null;
}

/**
 * Mistral voice slug or UUID for Voxtral TTS.
 * Preset slugs on La Plateforme use en_/gb_ prefixes (e.g. en_paul_neutral).
 * Env ECHO_TTS_VOICE_* overrides per language; ECHO_TTS_VOICE overrides all.
 */
export function echoVoiceIdForLanguage(appLanguage: string): string {
  const global = process.env.ECHO_TTS_VOICE?.trim();
  if (global) return global;

  const code = appLanguage.slice(0, 2).toLowerCase();
  const envMap: Record<string, string | undefined> = {
    it: process.env.ECHO_TTS_VOICE_IT,
    en: process.env.ECHO_TTS_VOICE_EN,
    fr: process.env.ECHO_TTS_VOICE_FR,
    de: process.env.ECHO_TTS_VOICE_DE,
  };
  const defaults: Record<string, string> = {
    it: 'en_paul_neutral',
    en: 'en_paul_neutral',
    fr: 'en_paul_neutral',
    de: 'en_paul_neutral',
  };
  return envMap[code]?.trim() || defaults[code] || defaults.en;
}

export function isEchoTtsConfigured(): boolean {
  return Boolean(process.env.MISTRAL_API_KEY?.trim());
}
