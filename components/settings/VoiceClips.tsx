'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { forgetVoiceClipsState, voiceRequest } from '@/lib/client/voice-clips';
import { useTranslation } from '@/lib/i18n/i18n-context';
import type { VoiceClipsState } from '@/lib/voice-clips';

/** Un brano: l'audio si chiede solo quando si vuole ascoltare. */
function Clip({ id, label, accessToken }: { id: string; label: string; accessToken: string }) {
  const { t } = useTranslation();
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/voice?clip=${id}`, { headers: { Authorization: `Bearer ${accessToken}` } });
      if (!res.ok) throw new Error('clip_unavailable');
      setUrl(URL.createObjectURL(await res.blob()));
    } catch {
      toast.error(t.voiceClips.failed);
    } finally {
      setLoading(false);
    }
  };

  return url ? (
    <audio
      controls
      autoPlay
      src={url}
      aria-label={label}
      className="min-w-0 flex-1 basis-52"
      onError={() => {
        setUrl(null);
        toast.error(t.voiceClips.cannotPlay);
      }}
    />
  ) : (
    <Button
      variant="outline"
      className="min-h-11"
      disabled={loading}
      aria-label={`${t.voiceClips.listen}: ${label}`}
      onClick={() => void load()}
    >
      {t.voiceClips.listen}
    </Button>
  );
}

/** Consenso scritto a conservare pochi brani di voce: si riascoltano, si eliminano, si ritira tutto. */
export function VoiceClips({ heading }: { heading: ReactNode }) {
  const { session } = useAuth();
  const { t, language } = useTranslation();
  const accessToken = session?.access_token;
  const [state, setState] = useState<VoiceClipsState | null>(null);
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    void voiceRequest(accessToken).then((found) => {
      if (!cancelled && found) setState(found);
    });
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  if (!state || !accessToken) return null;

  const run = async (init: RequestInit, query = '') => {
    setBusy(true);
    const next = await voiceRequest(accessToken, init, query);
    setBusy(false);
    if (!next) return toast.error(t.voiceClips.failed);
    forgetVoiceClipsState();
    setState(next);
  };

  const { consent, clips } = state;
  return (
    <section className="space-y-2">
      {heading}
      <div className="rounded-xl border border-border bg-card px-4 py-3.5 space-y-4">
        <p className="text-sm text-foreground">{t.voiceClips.intro}</p>
        {consent ? (
          <>
            <p className="text-sm text-muted-foreground">
              {t.voiceClips.granted
                .replace('{name}', consent.signedName)
                .replace('{date}', new Date(consent.grantedAt).toLocaleDateString(language, { dateStyle: 'long' }))}
            </p>
            {clips.length === 0 && <p className="text-sm">{t.voiceClips.empty}</p>}
            {clips.map((clip, i) => (
              <div key={clip.id} className="flex flex-wrap items-center gap-3">
                <Clip
                  id={clip.id}
                  label={t.voiceClips.clip.replace('{n}', String(i + 1))}
                  accessToken={accessToken}
                />
                <Button
                  variant="outline"
                  className="min-h-11"
                  disabled={busy}
                  aria-label={`${t.voiceClips.remove}: ${t.voiceClips.clip.replace('{n}', String(i + 1))}`}
                  onClick={() => void run({ method: 'DELETE' }, `?clip=${clip.id}`)}
                >
                  {t.voiceClips.remove}
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              className="min-h-11 h-auto whitespace-normal"
              disabled={busy}
              onClick={() => void run({ method: 'DELETE' })}
            >
              {t.voiceClips.revoke}
            </Button>
            <p className="text-xs text-muted-foreground">{t.voiceClips.revokeHint}</p>
          </>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void run({
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ signedName: name, language }),
              });
            }}
          >
            <label className="flex min-h-11 items-start gap-3 text-sm">
              <Checkbox
                className="mt-0.5 h-5 w-5"
                checked={agreed}
                onCheckedChange={(checked) => setAgreed(checked === true)}
              />
              <span>{t.voiceClips.consentText}</span>
            </label>
            <label className="block space-y-1.5 text-sm">
              <span>{t.voiceClips.sign}</span>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="off"
                maxLength={200}
                className="min-h-11 text-base"
              />
            </label>
            <Button type="submit" className="min-h-11" disabled={busy || !agreed || name.trim().length < 3}>
              {t.voiceClips.grant}
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
