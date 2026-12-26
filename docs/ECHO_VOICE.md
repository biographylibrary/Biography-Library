# Voice in Biography Library

How speech becomes text, how text is read aloud, and what is stored where. Updated December 2026.

Transcription and the language model run on Infomaniak (Switzerland). Mistral (EU) is used **only** to read text aloud, never to transcribe or write. Everything is turn-based: there is no duplex or streaming audio.

## From voice to text

1. **Recording** (`lib/echo/use-voice-recorder.ts`). `MediaRecorder` at 32 kbit/s, up to 60 minutes. A new part starts at a pause after 4 minutes, or at 5 minutes. Finished parts are transcribed while the person is still talking.
2. **Local copy** (`lib/echo/recording-store.ts`). Audio goes to IndexedDB (`bl-recordings`) every second, together with the text of the parts already transcribed and the purpose of the recording: file name for an import, `StoryContext` for «Racconta» (question, draft or block being corrected). Copies saved before these fields existed have neither, and still work. Kept 30 days at most.
3. **Transcription** (`transcribe-parts.ts` → `whisper-stt.ts` → Edge Function `audio-transcription` → Infomaniak Whisper). 180 s timeout per part. With several parts, the per-minute limit is waited out; the daily limit is not. The language sent is that of the biography text, never that of the interface.
4. **Delivery** (`lib/echo/deliver-recording.ts`). The single place that transcribes, delivers and deletes, used by recording, import and resuming. The local copy is deleted only after the receiver accepted the text; if it answers `false`, the copy stays and can be retried.

Leaving the page lets the part in flight finish and stores its text; nothing is delivered. «Lo faccio dopo» stops at once and keeps the copy. `EchoSavedRecordings` lists the copies: the Echo chat shows neither imports nor corrections, the import dialog shows only imports, «Racconta» shows everything and puts it back where it belongs. When the network returns the oldest copy resumes by itself, except corrections and silent recordings.

## Imported audio files

`use-audio-import.ts` → `import-audio.ts` → `/api/audio-import/[id]` → `lib/server/audio-import.ts`. Up to 300 MB and 2 hours, sent in chunks. The server converts one file at a time with ffmpeg, splits it at pauses and keeps it only in a temporary folder: the original goes after conversion, the rest when the phone has the parts, or after one hour. Cancelling stops the conversion too. From there on it is a recording like any other.

## Reading aloud

Echo's replies (`lib/echo/echo-playback.ts`, off until the person turns it on) and the texts of «Racconta» (`lib/story/read-aloud.ts`) use Mistral Voxtral through `POST /api/agents/echo/tts`. If it is unavailable, only a voice **installed on the device** is used (`lib/story/local-voice.ts`): some browser voices send the text to their maker. Without one, nothing is read.

## Voice clips

With a signed consent, the first 36 seconds of up to 5 recordings are kept in the private bucket `voice-clips` (`lib/server/voice-clips.ts`). Settings plays them through `GET /api/voice?clip=<id>`, because the Content Security Policy allows only audio from our own origin or `blob:`. Withdrawing the consent deletes everything.

## Limits that must agree

| Limit | App | Edge Function |
|-------|-----|---------------|
| 12 MB per part | `ECHO_MAX_AUDIO_BYTES` in `lib/echo/recording-limits.ts` | `MAX_AUDIO_BYTES` in `index.ts` |
| 10 per minute, 60 successful per day | messages and waiting in `transcribe-parts.ts` | `rules.ts` |

A test (`lib/__tests__/audio-transcription-rules.test.ts`) compares the sizes. The Edge Function is deployed separately from the app: change it so that the published app keeps working.

## Environment variables

```env
MISTRAL_API_KEY=
ECHO_TTS_MODEL=voxtral-mini-tts-2603

# Optional: voice slug or UUID, default en_paul_neutral. ECHO_TTS_VOICE overrides the others.
ECHO_TTS_VOICE=
ECHO_TTS_VOICE_IT=
ECHO_TTS_VOICE_EN=
ECHO_TTS_VOICE_FR=
ECHO_TTS_VOICE_DE=
```

Transcription uses the Supabase secrets `INFOMANIAK_AI_TOKEN` and `INFOMANIAK_AI_ENDPOINT`. Health check: `GET /api/agents/echo/tts`.
