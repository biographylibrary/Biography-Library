'use client';

import { useEffect } from 'react';
import { Loader2, Mic, RotateCw, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconHint } from '@/components/ui/icon-hint';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { cn } from '@/lib/utils';
import { echoOrbStateFromMic } from '@/lib/echo/echo-playback';
import {
  useVoiceRecorder,
  type EchoVoiceNotice,
  type VoiceRecorderOptions,
} from '@/lib/echo/use-voice-recorder';
import type { EchoOrbState } from './EchoOrb';

export type { EchoVoiceNotice };

interface EchoVoiceSessionProps extends VoiceRecorderOptions {
  onOrbStateChange?: (state: EchoOrbState) => void;
  className?: string;
}

export function EchoVoiceSession({
  onOrbStateChange,
  className,
  ...options
}: EchoVoiceSessionProps) {
  const { t } = useTranslation();
  const recorder = useVoiceRecorder(options);
  const { phase } = recorder;
  const { accessToken, disabled } = options;

  useEffect(() => {
    onOrbStateChange?.(echoOrbStateFromMic(phase));
  }, [phase, onOrbStateChange]);

  const toggle = () => {
    if (phase === 'recording') recorder.stop();
    else if (phase === 'idle') void recorder.start();
  };

  const recording = phase === 'recording';
  const micDisabled = disabled || !recorder.supported || !accessToken || phase === 'transcribing';

  return (
    <>
      <IconHint label={recording ? t.echo.recordingStopSend : t.echo.microphone}>
        <Button
          type="button"
          variant={recording ? 'destructive' : 'outline'}
          size="icon"
          className={cn(
            'rounded-full h-11 w-11 shrink-0',
            recording && 'animate-pulse ring-4 ring-destructive/30',
            className
          )}
          disabled={micDisabled}
          onClick={toggle}
          aria-pressed={recording}
          aria-label={recording ? t.echo.recordingStopSend : t.echo.microphone}
          title={
            !recorder.supported
              ? 'Voice input needs a modern browser with microphone support'
              : !accessToken
                ? 'Sign in to use voice'
                : recording
                  ? t.echo.recordingStopSend
                  : phase === 'transcribing'
                    ? t.voice.transcribing
                    : t.echo.microphone
          }
        >
          {phase === 'transcribing' ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : recording ? (
            <Square className="h-4 w-4 fill-current" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </Button>
      </IconHint>
      {recorder.canRetry && (
        <IconHint label={t.echo.voiceRetryTranscription}>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className={cn('rounded-full h-11 w-11 shrink-0', className)}
            disabled={disabled || !accessToken}
            aria-label={t.echo.voiceRetryTranscription}
            onClick={recorder.retryFailed}
          >
            <RotateCw className="h-4 w-4" />
          </Button>
        </IconHint>
      )}
    </>
  );
}

export { stopEchoSpeech, speakEchoReply, isEchoTtsAvailable } from '@/lib/echo/echo-playback';
