/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';
import ErrorPage from '@/app/error';
import { logger } from '@/lib/logger';

vi.mock('@/lib/i18n/i18n-context', () => ({
  useTranslation: () => ({
    language: 'it',
    t: translations.it,
    setLanguage: async () => {},
    syncLanguageFromProfile: () => {},
    isLoading: false,
  }),
}));

vi.mock('@/lib/logger', () => ({
  logger: { critical: vi.fn(), warn: vi.fn() },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('app/error', () => {
  it('mostra i testi italiani e non «Something went wrong»', () => {
    const error = Object.assign(new Error('boom'), { digest: 'd1' });
    render(<ErrorPage error={error} reset={() => {}} />);

    expect(screen.getByText(translations.it.errors.title)).toBeTruthy();
    expect(screen.getByText(translations.it.errors.description)).toBeTruthy();
    expect(screen.getByText(translations.it.errors.tryAgain)).toBeTruthy();
    expect(screen.getByText(translations.it.errors.goToDashboard)).toBeTruthy();
    expect(screen.queryByText('Something went wrong')).toBeNull();
  });

  it('se manca un file della versione vecchia ricarica la pagina invece di riprovare', () => {
    const reload = vi.fn();
    vi.stubGlobal('location', { ...window.location, pathname: '/', reload });
    const reset = vi.fn();
    const error = Object.assign(new Error('Loading chunk 12 failed.'), { name: 'ChunkLoadError' });
    render(<ErrorPage error={error} reset={reset} />);
    fireEvent.click(screen.getByText(translations.it.errors.tryAgain));

    expect(reload).toHaveBeenCalledTimes(1);
    expect(reset).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalled();
  });
});
