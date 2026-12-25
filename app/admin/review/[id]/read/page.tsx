'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { EmergencyTranslation, type ReviewTranslation } from '@/components/admin/EmergencyTranslation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { fetchWithAgentAuth } from '@/lib/auth-token';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { cn } from '@/lib/utils';
import {
  findPassages,
  passageSeverity,
  photoLabel,
  splitParagraphs,
  type ReviewBlock,
  type StoredPassage,
} from '@/lib/review/highlight';
import { fetchMyReviewLanguages } from '@/lib/review/reviewer-languages';

interface ReviewText {
  title: string;
  authorName: string;
  language: string | null;
  blocks: ReviewBlock[];
  passages: StoredPassage[];
}

interface Photo {
  id: string;
  url: string;
  caption: string | null;
}

/** Un blocco del testo esaminato, a paragrafi, con le frasi segnalate evidenziate e, se serve, tradotto. */
function MarkedText({
  text,
  passages,
  translated,
}: {
  text: string;
  passages: StoredPassage[];
  translated: (paragraph: number) => Array<string | null> | undefined;
}) {
  const { t, language } = useTranslation();
  const ranges = findPassages(text, passages);
  const paragraphs = splitParagraphs(text);

  return (
    <div className="space-y-4 font-serif text-base leading-relaxed">
      {paragraphs.map((p, index) => {
        const heading = /^#{1,6}\s+/.exec(text.slice(p.start, p.end));
        let cursor = p.start + (heading ? heading[0].length : 0);
        const pieces: React.ReactNode[] = [];
        for (const r of ranges) {
          if (r.end <= cursor || r.start >= p.end) continue;
          const start = Math.max(r.start, cursor);
          const end = Math.min(r.end, p.end);
          pieces.push(<Fragment key={`t${cursor}`}>{text.slice(cursor, start)}</Fragment>);
          pieces.push(
            <mark
              key={`m${start}`}
              data-passage={r.passage}
              className="rounded px-0.5 bg-brand-mustardLight text-brand-ink underline decoration-2 underline-offset-4"
              title={passages[r.passage]?.reason ?? undefined}
            >
              {text.slice(start, end)}
            </mark>
          );
          cursor = end;
        }
        pieces.push(<Fragment key="end">{text.slice(cursor, p.end)}</Fragment>);
        const flagged = ranges.some((r) => r.start < p.end && r.end > p.start);
        const translation = translated(index);
        return (
          <div key={p.start} className={translation ? 'grid gap-2 md:grid-cols-2 md:gap-6' : undefined}>
            {heading ? (
              <h3 className="text-xl pt-2">{pieces}</h3>
            ) : (
              <p className="whitespace-pre-wrap">{pieces}</p>
            )}
            {translation && (
              <p
                lang={language}
                aria-label={t.admin.reviewTranslateLabel}
                className={cn(
                  'whitespace-pre-wrap border-l pl-3 font-sans text-sm leading-relaxed',
                  flagged ? 'border-brand-mustardDark bg-brand-mustardLight/40 dark:bg-brand-mustardLight/10' : 'border-border'
                )}
              >
                {translation.map((piece, k) => (
                  <Fragment key={k}>{piece ?? <strong>{t.admin.reviewTranslateMissing}</strong>} </Fragment>
                ))}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function AdminReviewReadPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useTranslation();
  const id = params.id as string;
  const [data, setData] = useState<ReviewText | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photosFailed, setPhotosFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [myLanguages, setMyLanguages] = useState<string[] | null>(null);
  const [translation, setTranslation] = useState<ReviewTranslation | null>(null);

  useEffect(() => {
    if (user?.id) void fetchMyReviewLanguages(user.id).then(setMyLanguages).catch(() => setMyLanguages([]));
  }, [user?.id]);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchWithAgentAuth(`/api/admin/review/${id}/text`).catch(() => null);
    const body = res?.ok ? ((await res.json()) as ReviewText) : null;
    setData(body);
    setLoading(false);

    const [cover, gallery] = await Promise.all(
      ['cover-photo', 'gallery-photos'].map((path) =>
        fetchWithAgentAuth(`/api/biography/${id}/${path}`)
          .then(async (r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    );
    setPhotosFailed(!cover || !gallery);
    setPhotos([
      ...(cover?.url ? [{ id: 'cover', url: cover.url as string, caption: null }] : []),
      ...((gallery?.photos as Photo[] | undefined) ?? []),
    ]);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center">
        <p className="text-muted-foreground mb-4">{t.view.notFoundOrDenied}</p>
        <Button variant="outline" onClick={() => router.push('/admin/review')}>
          {t.admin.reviewPageTitle}
        </Button>
      </div>
    );
  }

  const blockTitle = (key: string) =>
    (t.admin.reviewBlocks as Record<string, string>)[key] ??
    (t.sectionTitles as Record<string, string>)[key] ??
    key;
  const located = new Set(
    data.blocks.flatMap((b) => findPassages(b.text, data.passages).map((r) => r.passage))
  );
  const photoWords = { photo: t.editor.authorCheck.photo, cover: t.editor.authorCheck.cover };
  const readsIt = myLanguages?.includes((data.language ?? 'en').split('-')[0].toLowerCase()) ?? true;
  /** Le segnalazioni che riguardano una foto: la copertina non ha qui il proprio numero di riga. */
  const photoPassages = (photo: Photo) =>
    data.passages.filter((p) => (photo.id === 'cover' ? p.section_key === 'photo:cover' : p.media_id === photo.id));
  const severities = [t.admin.reviewSeverity1, t.admin.reviewSeverity2, t.admin.reviewSeverity3];

  return (
    <div className="min-h-full bg-background">
      <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <Button variant="ghost" size="sm" className="gap-1.5 shrink-0" asChild>
            <Link href={`/admin/review?biography=${id}`}>
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t.admin.reviewPageTitle}</span>
            </Link>
          </Button>
          <span className="text-sm text-muted-foreground truncate">{data.title || '—'}</span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8 pb-6 border-b border-border">
          <h1 className="text-3xl sm:text-4xl font-serif mb-2">{data.title}</h1>
          <p className="text-lg text-muted-foreground">
            {t.view.by} {data.authorName || '—'}
            {data.language ? ` · ${data.language}` : ''}
          </p>
          <p className="text-sm text-muted-foreground mt-3">{t.admin.reviewTextNote}</p>
        </div>

        {!readsIt && <EmergencyTranslation biographyId={id} onChange={setTranslation} />}

        {data.passages.length > 0 && (
          <section className="mb-10 rounded-lg border border-border p-4" aria-label={t.admin.reviewFlaggedPassages}>
            <h2 className="text-lg mb-3">
              {data.passages.length} {t.admin.reviewFlaggedPassages}
            </h2>
            <ul className="space-y-3 text-sm">
              {data.passages.map((p, i) => (
                <li key={i}>
                  <strong>{severities[passageSeverity(p) - 1]}.</strong>{' '}
                  {photoLabel(p.section_key, photoWords) && <strong>{photoLabel(p.section_key, photoWords)}: </strong>}
                  {p.reason}
                  {(translation?.passages[i]?.reason || translation?.passages[i]?.text) && (
                    <span className="block mt-1 border-l border-border pl-3">
                      {translation.passages[i].text && <q className="italic">{translation.passages[i].text}</q>}{' '}
                      {translation.passages[i].reason}
                    </span>
                  )}
                  {!located.has(i) && !p.media_id && (
                    <span className="block text-muted-foreground mt-1">
                      {p.text?.trim() ? `«${p.text}» ${t.admin.reviewPassageNotFound}` : t.admin.reviewPassageNoText}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <article>
          {data.blocks.map((b, i) => (
            <section key={i} className="mb-10">
              <h2 className="text-2xl font-serif mb-4">{blockTitle(b.key)}</h2>
              <MarkedText
                text={b.text}
                passages={data.passages}
                translated={(paragraph) => translation?.paragraphs[`${i}:${paragraph}`]}
              />
            </section>
          ))}
        </article>

        {(photos.length > 0 || photosFailed) && (
          <section className="border-t border-border pt-8">
            <h2 className="text-2xl font-serif mb-2">{t.admin.reviewPhotosTitle}</h2>
            <p className="text-sm text-muted-foreground mb-4">
              {photosFailed ? t.admin.reviewPhotosError : t.admin.reviewPhotosNote}
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {photos.map((p, i) => {
                const doubts = photoPassages(p);
                const number = i + 1 - (photos[0]?.id === 'cover' ? 1 : 0);
                return (
                  <figure key={p.id} className={cn(doubts.length > 0 && 'rounded-lg p-3 tone-warning')}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt={p.caption ?? ''} className="w-full max-h-[420px] object-contain rounded-lg bg-muted" />
                    <figcaption className="text-sm mt-1">
                      <strong>{p.id === 'cover' ? photoWords.cover : `${photoWords.photo} ${number}`}</strong>
                      {p.caption ? `: ${p.caption}` : ''}
                      {doubts.map((d, k) => (
                        <span key={k} className="block mt-1">
                          {severities[passageSeverity(d) - 1]}: {d.reason}
                        </span>
                      ))}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
