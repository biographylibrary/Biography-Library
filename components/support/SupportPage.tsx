'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { useTranslation } from '@/lib/i18n/i18n-context';
import type { Language } from '@/lib/i18n/translations';
import type { SupportConfig } from '@/lib/server/support-config';
import { cn } from '@/lib/utils';

const ASSOCIATION_EMAIL = 'support@biographylibrary.org';
const RECIPIENT = ['Biography Library', 'Via Monte Carmen 10', '6900 Lugano'];
const CONTACT_FORM: Record<Language, string> = {
  it: 'https://biographylibrary.org/it/#contacts',
  en: 'https://biographylibrary.org/#contacts',
  fr: 'https://biographylibrary.org/fr/#contacts',
  de: 'https://biographylibrary.org/de/#contacts',
};
const COPIED_MS = 4000;

const mailto = (subject: string) => `mailto:${ASSOCIATION_EMAIL}?subject=${encodeURIComponent(subject)}`;

function ActionLink({
  href,
  external = false,
  variant = 'default',
  children,
}: {
  href: string;
  external?: boolean;
  variant?: 'default' | 'outline';
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(buttonVariants({ variant }), 'h-auto min-h-[3rem] whitespace-normal px-5 py-3 text-center text-base')}
    >
      {children}
    </a>
  );
}

function MemberCard({ title, price, body, action }: { title: string; price: string; body: string; action: ReactNode }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 text-card-foreground">
      <h3 className="font-serif text-xl tracking-tight">{title}</h3>
      <p className="text-lg leading-snug">{price}</p>
      <p className="text-base leading-relaxed">{body}</p>
      {action && <div className="mt-auto flex flex-col pt-3">{action}</div>}
    </li>
  );
}

function Iban({ iban, copyLabel, copiedLabel }: { iban: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(iban);
      setCopied(true);
    } catch {
      // Senza accesso agli appunti l'IBAN resta selezionato, pronto da copiare a mano.
      if (textRef.current) window.getSelection()?.selectAllChildren(textRef.current);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <span ref={textRef} className="font-mono text-lg">
        {iban.match(/.{1,4}/g)?.join(' ')}
      </span>
      <button type="button" onClick={copy} className={cn(buttonVariants({ variant: 'outline' }), 'h-12 text-base')}>
        {copied ? copiedLabel : copyLabel}
      </button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </div>
  );
}

export function SupportPage({ config }: { config: SupportConfig }) {
  const { language, t } = useTranslation();
  const s = t.supportUs;
  const { twint } = config;

  // Il server conosce la lingua solo dal cookie: qui il titolo segue quella davvero in uso.
  useEffect(() => {
    document.title = s.meta.title;
  }, [s.meta.title]);

  return (
    <article className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:py-16">
      <header className="max-w-2xl space-y-4">
        <h1 className="font-serif text-3xl tracking-tight sm:text-4xl">{s.hero.title}</h1>
        <p className="text-lg leading-relaxed">{s.hero.body}</p>
        <p className="text-base leading-relaxed text-muted-foreground">{s.hero.cost}</p>
      </header>

      <section aria-labelledby="support-member" className="space-y-6">
        <div className="max-w-2xl space-y-3">
          <h2 id="support-member" className="font-serif text-2xl tracking-tight">
            {s.member.title}
          </h2>
          <p className="text-base leading-relaxed">{s.member.intro}</p>
          <p className="text-base leading-relaxed">{s.member.benefits}</p>
        </div>
        <ul className={cn('grid gap-4', config.showFounding ? 'lg:grid-cols-3' : 'lg:grid-cols-2')}>
          <MemberCard
            title={s.standard.title}
            price={s.standard.price}
            body={s.standard.body}
            action={twint.member && <ActionLink external href={twint.member}>{s.standard.button}</ActionLink>}
          />
          {config.showFounding && (
            <MemberCard
              title={s.founding.title}
              price={s.founding.price}
              body={s.founding.body}
              action={twint.founding && <ActionLink external href={twint.founding}>{s.founding.button}</ActionLink>}
            />
          )}
          <MemberCard
            title={s.company.title}
            price={s.company.price}
            body={s.company.body}
            action={<ActionLink href={mailto(s.company.subject)}>{s.company.button}</ActionLink>}
          />
        </ul>
      </section>

      <section aria-labelledby="support-donation" className="max-w-2xl space-y-3">
        <h2 id="support-donation" className="font-serif text-xl tracking-tight">
          {s.donation.title}
        </h2>
        <p className="text-base leading-relaxed">{s.donation.body}</p>
        {twint.donation && (
          <ActionLink external variant="outline" href={twint.donation}>
            {s.donation.button}
          </ActionLink>
        )}
      </section>

      <section aria-labelledby="support-bank" className="max-w-2xl space-y-4">
        <h2 id="support-bank" className="font-serif text-xl tracking-tight">
          {s.bank.title}
        </h2>
        <p className="text-base leading-relaxed">{s.bank.body}</p>
        <dl className="space-y-4">
          <div>
            <dt className="text-sm text-muted-foreground">{s.bank.recipient}</dt>
            <dd className="text-base leading-relaxed">
              {RECIPIENT.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{s.bank.iban}</dt>
            <dd>
              <Iban iban={config.iban} copyLabel={s.bank.copy} copiedLabel={s.bank.copied} />
            </dd>
          </div>
          {config.bic && (
            <div>
              <dt className="text-sm text-muted-foreground">{s.bank.bic}</dt>
              <dd className="font-mono text-lg">{config.bic}</dd>
            </div>
          )}
        </dl>
        <ActionLink variant="outline" href={mailto(s.bank.subject)}>
          {s.bank.email}
        </ActionLink>
      </section>

      <section aria-labelledby="support-faq" className="max-w-2xl space-y-5">
        <h2 id="support-faq" className="font-serif text-xl tracking-tight">
          {s.faq.title}
        </h2>
        {s.faq.items.map((item) => (
          <div key={item.q} className="space-y-1">
            <h3 className="text-base">{item.q}</h3>
            <p className="text-base leading-relaxed text-muted-foreground">{item.a}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="support-other" className="max-w-2xl space-y-3">
        <h2 id="support-other" className="font-serif text-xl tracking-tight">
          {s.other.title}
        </h2>
        <p className="text-base leading-relaxed">{s.other.body}</p>
        <ActionLink external variant="outline" href={CONTACT_FORM[language]}>
          {s.other.button}
        </ActionLink>
      </section>
    </article>
  );
}
