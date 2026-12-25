'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { markNewsSeen, unseenNews, type News } from '@/lib/whats-new';

/**
 * Avviso delle novità importanti: resta nella Home finché non si sceglie «Ho capito».
 * Chi manca da tempo vede solo l'ultima, con le altre a richiesta.
 */
export function WhatsNew({ userId, registeredAt }: { userId: string; registeredAt: string }) {
  const { t, language } = useTranslation();
  const [news, setNews] = useState<News[]>([]);
  const [showOlder, setShowOlder] = useState(false);

  useEffect(() => setNews(unseenNews(userId, registeredAt)), [userId, registeredAt]);

  if (!news.length) return null;
  return (
    <section
      aria-labelledby="whats-new"
      className="rounded-2xl bg-accent p-5 text-accent-foreground"
    >
      <h2 id="whats-new" className="text-base">
        {t.whatsNew.title}
      </h2>
      {(showOlder ? news : news.slice(0, 1)).map((item) => (
        <div key={item.at} className="mb-4">
          <h3 className="mb-2 text-xl leading-snug">{item.text[language].title}</h3>
          {item.text[language].body.map((paragraph) => (
            <p key={paragraph} className="mb-2 text-lg leading-snug">
              {paragraph}
            </p>
          ))}
        </div>
      ))}
      {news.length > 1 && !showOlder && (
        <Button
          variant="ghost"
          className="mb-3 h-auto min-h-12 w-full whitespace-normal text-lg underline hover:bg-transparent hover:text-accent-foreground"
          onClick={() => setShowOlder(true)}
        >
          {t.whatsNew.older}
        </Button>
      )}
      <Button
        className="min-h-12 w-full bg-accent-foreground text-lg text-accent hover:bg-accent-foreground/90"
        onClick={() => {
          markNewsSeen(userId, news);
          setNews([]);
        }}
      >
        {t.whatsNew.close}
      </Button>
    </section>
  );
}
