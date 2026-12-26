'use client';

import { useEffect, useState, useCallback } from 'react';
import { BrainCircuit, Info } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/i18n-context';
import { supabase } from '@/lib/supabase';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type TimeFilter = 'today' | 'last7' | 'last30' | 'all';

/** Riepilogo calcolato nel database da `admin_ai_usage`. */
interface AiUsage {
  users: number;
  by_model: {
    purpose: string;
    model: string | null;
    requests: number;
    errors: number;
    tokens: number;
    last_error: string | null;
  }[];
  top_users: { user_id: string; name: string | null; email: string | null; requests: number; last_used: string }[];
  days: { date: string; requests: number; users: number }[];
}

const DAYS: Record<TimeFilter, number | null> = { today: 1, last7: 7, last30: 30, all: null };

/** Oltre un errore ogni cinque richieste, e non per un caso isolato, l'amministrazione va avvisata. */
const ERROR_RATE_WARNING = 0.2;
const MIN_REQUESTS_FOR_WARNING = 5;

const manyErrors = (m: { requests: number; errors: number }) =>
  m.requests >= MIN_REQUESTS_FOR_WARNING && m.errors / m.requests >= ERROR_RATE_WARNING;

const sum = (rows: AiUsage['by_model'], key: 'requests' | 'errors' | 'tokens') =>
  rows.reduce((n, r) => n + r[key], 0);

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
      <p className="text-3xl text-foreground tabular-nums">{value}</p>
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
      {children}
    </h2>
  );
}

function AiStatsContent() {
  const { t } = useTranslation();

  const [filter, setFilter] = useState<TimeFilter>('last7');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [usage, setUsage] = useState<AiUsage | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: loadError } = await supabase.rpc('admin_ai_usage', { p_days: DAYS[filter] });
    if (loadError) setError(t.admin.aiStatsLoadError);
    else setUsage(data as AiUsage);
    setLoading(false);
  }, [filter, t.admin.aiStatsLoadError]);

  useEffect(() => {
    load();
  }, [load]);

  const byModel = usage?.by_model ?? [];
  const topUsers = usage?.top_users ?? [];
  const days = usage?.days ?? [];
  const failing = byModel.filter(manyErrors);

  return (
    <div className="max-w-5xl mx-auto">
        <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl tone-info shrink-0">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-serif tracking-tight text-foreground">
                {t.admin.aiStatsPageTitle}
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">{t.admin.aiStatsPageSubtitle}</p>
            </div>
          </div>

          <Select value={filter} onValueChange={(v) => setFilter(v as TimeFilter)}>
            <SelectTrigger className="w-44 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">{t.admin.aiStatsFilterToday}</SelectItem>
              <SelectItem value="last7">{t.admin.aiStatsFilterLast7}</SelectItem>
              <SelectItem value="last30">{t.admin.aiStatsFilterLast30}</SelectItem>
              <SelectItem value="all">{t.admin.aiStatsFilterAllTime}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="notice tone-info flex items-center gap-2 px-4 py-3 text-sm mb-8">
          <Info className="h-4 w-4 shrink-0" />
          <span>{t.admin.aiStatsDataNote}</span>
        </div>

        {error && (
          <div className="notice tone-danger mb-6 p-4 text-sm">
            {error}
          </div>
        )}

        {!loading && failing.length > 0 && (
          <div role="alert" className="notice tone-danger mb-6 p-4 text-sm">
            {t.admin.aiStatsErrorsHigh.replace(
              '{items}',
              failing
                .map((m) => `${m.purpose}, ${m.model ?? '-'} (${m.errors}/${m.requests}${m.last_error ? `, ${m.last_error}` : ''})`)
                .join('; ')
            )}
          </div>
        )}

        <section className="mb-10">
          <SectionHeading>{t.admin.aiStatsSection1}</SectionHeading>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label={t.admin.aiStatsTotalRequests}
              value={loading ? '…' : sum(byModel, 'requests').toLocaleString()}
            />
            <StatCard
              label={t.admin.aiStatsUniqueUsers}
              value={loading ? '…' : (usage?.users ?? 0).toLocaleString()}
            />
            <StatCard
              label={t.admin.aiStatsTokens}
              value={loading ? '…' : sum(byModel, 'tokens').toLocaleString()}
            />
            <StatCard
              label={t.admin.aiStatsErrors}
              value={loading ? '…' : sum(byModel, 'errors').toLocaleString()}
            />
          </div>
        </section>

        <section className="mb-10">
          <SectionHeading>{t.admin.aiStatsSection2}</SectionHeading>
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                    <div className="h-4 flex-1 bg-muted rounded animate-pulse" />
                    <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                  </div>
                ))}
              </div>
            ) : byModel.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-muted-foreground">
                {t.admin.aiStatsNoData}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="px-4 py-3 text-left text-muted-foreground">{t.admin.aiStatsColAction}</th>
                      <th className="px-4 py-3 text-left text-muted-foreground">{t.admin.aiStatsColModel}</th>
                      <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.aiStatsColCount}</th>
                      <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.aiStatsTokens}</th>
                      <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.aiStatsErrors}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {byModel.map((m) => (
                      <tr key={`${m.purpose} ${m.model}`} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-mono text-foreground">{m.purpose}</td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{m.model ?? '-'}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{m.requests.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{m.tokens.toLocaleString()}</td>
                        <td className={`px-4 py-3 text-right tabular-nums ${manyErrors(m) ? 'text-destructive' : ''}`}>
                          {m.errors.toLocaleString()}
                          {m.last_error && <span className="block text-xs text-muted-foreground">{m.last_error}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section className="mb-10">
          <SectionHeading>{t.admin.aiStatsSection3}</SectionHeading>
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-4 py-3 text-left text-muted-foreground">{t.admin.aiStatsColName}</th>
                    <th className="px-4 py-3 text-left text-muted-foreground hidden sm:table-cell">{t.admin.aiStatsColEmail}</th>
                    <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.aiStatsColTotalRequests}</th>
                    <th className="px-4 py-3 text-right text-muted-foreground hidden md:table-cell">{t.admin.aiStatsColLastUsed}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-4 py-3"><div className="h-4 w-28 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 hidden sm:table-cell"><div className="h-4 w-40 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-3 text-right"><div className="h-4 w-10 bg-muted rounded animate-pulse ml-auto" /></td>
                        <td className="px-4 py-3 hidden md:table-cell text-right"><div className="h-4 w-24 bg-muted rounded animate-pulse ml-auto" /></td>
                      </tr>
                    ))
                  ) : topUsers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-10 text-center text-sm text-muted-foreground">
                        {t.admin.aiStatsNoData}
                      </td>
                    </tr>
                  ) : (
                    topUsers.map((u, i) => (
                      <tr key={u.user_id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs tabular-nums text-muted-foreground w-5">{i + 1}.</span>
                            <span className="text-foreground">{u.name ?? '-'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground text-xs">{u.email ?? '-'}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{u.requests.toLocaleString()}</td>
                        <td className="px-4 py-3 hidden md:table-cell text-right text-xs text-muted-foreground">
                          {fmtDateTime(u.last_used)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section>
          <SectionHeading>{t.admin.aiStatsSection4}</SectionHeading>
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-4 py-3 text-left text-muted-foreground">{t.admin.aiStatsColDate}</th>
                    <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.aiStatsColCount}</th>
                    <th className="px-4 py-3 text-right text-muted-foreground">{t.admin.aiStatsColUniqueUsers}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    Array.from({ length: 14 }).map((_, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2"><div className="h-4 w-24 bg-muted rounded animate-pulse" /></td>
                        <td className="px-4 py-2 text-right"><div className="h-4 w-10 bg-muted rounded animate-pulse ml-auto" /></td>
                        <td className="px-4 py-2 text-right"><div className="h-4 w-10 bg-muted rounded animate-pulse ml-auto" /></td>
                      </tr>
                    ))
                  ) : days.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-10 text-center text-sm text-muted-foreground">
                        {t.admin.aiStatsNoData}
                      </td>
                    </tr>
                  ) : (
                    days.map((d) => (
                      <tr
                        key={d.date}
                        className={`hover:bg-muted/30 transition-colors ${d.requests === 0 ? 'opacity-50' : ''}`}
                      >
                        <td className="px-4 py-2.5 text-foreground">
                          {fmtDate(d.date + 'T00:00:00Z')}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {d.requests.toLocaleString()}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                          {d.users.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
    </div>
  );
}

export default function AdminAiStatsPage() {
  return <AiStatsContent />;
}
