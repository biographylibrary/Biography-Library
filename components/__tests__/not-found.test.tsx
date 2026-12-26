/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

let pathname = '/nulla';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t: translations.it }) }));
import NotFound from '@/app/not-found';

afterEach(cleanup);
const t = translations.it;

describe('pagina non trovata', () => {
  it.each([
    ['/nulla', t.notFoundPage.body],
    ['/umani', t.notFoundPage.body],
    ['/id/UM-0000-K3NQ', t.umId.notFound],
    ['/um-0000-k3nq', t.umId.notFound],
  ])('%s', (path, text) => {
    pathname = path;
    render(<NotFound />);
    expect(screen.getByText(text)).toBeTruthy();
    expect(screen.getByRole('link', { name: t.notFoundPage.home }).getAttribute('href')).toBe('/');
  });
});
