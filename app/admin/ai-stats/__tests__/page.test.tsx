/** @vitest-environment jsdom */
import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { translations } from '@/lib/i18n/translations';

const rpc = vi.fn();
vi.mock('@/lib/supabase', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t: translations.it, language: 'it' }) }));

import AdminAiStatsPage from '@/app/admin/ai-stats/page';

const row = (over: Record<string, unknown>) => ({
  purpose: 'echo', model: 'gemma', requests: 100, errors: 0, tokens: 1000, last_error: null, ...over,
});
const usage = (by_model: unknown[]) => ({ data: { users: 3, by_model, top_users: [], days: [] }, error: null });

afterEach(() => {
  cleanup();
  rpc.mockReset();
});

describe('statistiche IA', () => {
  it('avvisa quando un modello fallisce spesso, con il motivo, e non per un caso isolato', async () => {
    rpc.mockResolvedValue(
      usage([
        row({}),
        row({ purpose: 'grammar', model: 'apertus', requests: 10, errors: 9, last_error: 'HTTP 404 model_not_found' }),
        row({ purpose: 'tts', model: 'voxtral', requests: 1, errors: 1 }),
      ])
    );
    render(<AdminAiStatsPage />);
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('grammar, apertus (9/10, HTTP 404 model_not_found)');
    expect(alert.textContent).not.toContain('voxtral');
    expect(alert.textContent).not.toContain('gemma');
    expect(rpc).toHaveBeenCalledWith('admin_ai_usage', { p_days: 7 });
  });

  it('se tutto va bene nessun avviso; se il riepilogo non si legge lo dice', async () => {
    rpc.mockResolvedValue(usage([row({})]));
    render(<AdminAiStatsPage />);
    await screen.findByText('gemma');
    expect(screen.queryByRole('alert')).toBeNull();
    cleanup();
    rpc.mockResolvedValue({ data: null, error: { message: 'forbidden' } });
    render(<AdminAiStatsPage />);
    expect(await screen.findByText(translations.it.admin.aiStatsLoadError)).toBeTruthy();
  });
});
