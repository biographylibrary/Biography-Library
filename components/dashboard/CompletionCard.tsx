'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  completionApplies,
  completionStage,
  pausedForDeadline,
  type CompletionChoice,
  type CompletionFields,
} from '@/lib/completion-deadline';
import { useAuth } from '@/lib/auth-context';
import { useTranslation } from '@/lib/i18n/i18n-context';

/** I 6 mesi per concludere la biografia: prima una data, poi una scelta. Decide sempre l'autore. */
export function CompletionCard({
  biography,
  onChanged,
}: {
  biography: CompletionFields & { id: string };
  onChanged: () => void;
}) {
  const { session } = useAuth();
  const { t, language } = useTranslation();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const date = (iso: string) => new Date(iso).toLocaleDateString(`${language}-CH`, { dateStyle: 'long' });

  if (link) {
    return (
      <section aria-live="polite" className="mb-6 rounded-2xl border border-border bg-card p-5 space-y-3">
        <p className="text-lg leading-snug">{t.completion.linkReady}</p>
        <p className="break-all rounded-md bg-muted px-3 py-2 text-base">{link}</p>
        <Button
          className="min-h-12 w-full text-lg"
          onClick={() =>
            void navigator.clipboard
              .writeText(link)
              .then(() => setCopied(true))
              .catch(() => setCopied(false))
          }
        >
          {copied ? t.completion.copied : t.completion.copy}
        </Button>
        <Button
          variant="outline"
          className="min-h-11 w-full text-base"
          onClick={() => {
            setLink(null);
            onChanged();
          }}
        >
          {t.common.close}
        </Button>
      </section>
    );
  }

  const paused = pausedForDeadline(biography);
  if (!biography.completion_due_at || (!paused && (biography.is_frozen || !completionApplies(biography)))) return null;
  const stage = completionStage(biography.completion_due_at, new Date());

  const choose = async (choice: CompletionChoice) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/biography/${biography.id}/deadline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session?.access_token ?? ''}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ choice }),
      });
      const result = (await res.json().catch(() => null)) as { dueAt?: string; shareToken?: string } | null;
      if (!res.ok || !result?.dueAt) {
        setMessage({ kind: 'error', text: t.completion.failed });
      } else if (choice === 'publish') {
        router.push(`/biography/${biography.id}/edit`);
      } else if (choice === 'link') {
        setLink(`${window.location.origin}/biography/${biography.id}/view?token=${result.shareToken}`);
      } else {
        setMessage({ kind: 'done', text: t.completion.extended.replace('{date}', date(result.dueAt)) });
        onChanged();
      }
    } catch {
      setMessage({ kind: 'error', text: t.completion.failed });
    } finally {
      setBusy(false);
    }
  };

  const status = message && (
    <p
      role={message.kind === 'error' ? 'alert' : 'status'}
      className={`notice px-4 py-3 text-base ${message.kind === 'error' ? 'tone-danger' : 'tone-info'}`}
    >
      {message.text}
    </p>
  );

  if (!stage && !paused) {
    return (
      <div className="mb-6">
        {status || (
          <p className="text-center text-base text-muted-foreground">
            {t.completion.reminder.replace('{date}', date(biography.completion_due_at))}
          </p>
        )}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="completion-title"
      className="mb-6 rounded-2xl border border-border bg-card p-5 space-y-3"
    >
      <h3 id="completion-title" className="text-xl leading-snug">
        {paused ? t.completion.pausedTitle : t.completion.title.replace('{date}', date(biography.completion_due_at))}
      </h3>
      <p className="text-lg leading-snug">{paused ? t.completion.pausedBody : t.completion.body}</p>
      <Button className="min-h-12 h-auto w-full whitespace-normal text-lg" disabled={busy} onClick={() => void choose('publish')}>
        {t.completion.publish}
      </Button>
      <Button
        variant="outline"
        className="min-h-12 h-auto w-full whitespace-normal text-lg"
        disabled={busy}
        onClick={() => void choose('link')}
      >
        {t.completion.link}
      </Button>
      {!biography.completion_extended_at && (
        <Button
          variant="outline"
          className="min-h-12 h-auto w-full whitespace-normal text-lg"
          disabled={busy}
          onClick={() => void choose('extend')}
        >
          {t.completion.extend}
        </Button>
      )}
      <p className="text-base text-muted-foreground">{t.completion.help}</p>
      {status}
    </section>
  );
}
