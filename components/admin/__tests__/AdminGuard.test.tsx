/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const auth = { user: { id: 'u1' } as { id: string } | null, role: null as string | null, loading: false, profileReady: false };
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('@/lib/auth-context', () => ({
  useAuth: () => auth,
  ADMIN_ROLES: ['reviewer', 'admin', 'super_admin'],
}));
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ t: translations.it }) }));

import { AdminGuard } from '@/components/admin/AdminGuard';

afterEach(cleanup);
const denied = () => screen.queryByText(translations.it.admin.guardAccessDenied);

describe('AdminGuard', () => {
  it('finché il ruolo non è arrivato aspetta, senza dire «accesso negato»', () => {
    const { rerender } = render(<AdminGuard><p>dentro</p></AdminGuard>);
    expect(denied()).toBeNull();
    expect(screen.queryByText('dentro')).toBeNull();
    Object.assign(auth, { role: 'admin', profileReady: true });
    rerender(<AdminGuard><p>dentro</p></AdminGuard>);
    expect(screen.getByText('dentro')).toBeTruthy();
  });

  it('a ruolo noto chi non è della redazione non entra', () => {
    Object.assign(auth, { role: 'user', profileReady: true });
    render(<AdminGuard><p>dentro</p></AdminGuard>);
    expect(denied()).toBeTruthy();
    expect(screen.queryByText('dentro')).toBeNull();
  });
});
