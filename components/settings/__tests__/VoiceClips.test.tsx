/** @vitest-environment jsdom */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { translations } from '@/lib/i18n/translations';

const t = translations.it.voiceClips;
vi.mock('@/lib/i18n/i18n-context', () => ({ useTranslation: () => ({ language: 'it', t: translations.it }) }));
vi.mock('@/lib/auth-context', () => ({ useAuth: () => ({ session: { access_token: 'tok' } }) }));

import { VoiceClips } from '@/components/settings/VoiceClips';

const fetchMock = vi.fn();
const revoke = vi.fn();
beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock.mockReset());
  URL.createObjectURL = () => 'blob:brano';
  URL.revokeObjectURL = revoke;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('un brano si ascolta dal nostro indirizzo, non da quello dell’archivio', async () => {
  fetchMock
    .mockResolvedValueOnce(
      Response.json({
        consent: { signedName: 'Ada', grantedAt: '2026-12-20T10:00:00Z', text: 'x' },
        clips: [{ id: 'c1', seconds: 36, createdAt: 'x', url: 'https://archivio.test/firmato' }],
      })
    )
    .mockResolvedValueOnce(new Response('OggS'));
  const view = render(<VoiceClips heading={null} />);
  const label = t.clip.replace('{n}', '1');
  fireEvent.click(await screen.findByRole('button', { name: `${t.listen}: ${label}` }));
  // Le regole di sicurezza della pagina ammettono solo audio del sito o `blob:`.
  expect((await screen.findByLabelText(label)).getAttribute('src')).toBe('blob:brano');
  expect(fetchMock).toHaveBeenLastCalledWith('/api/voice?clip=c1', { headers: { Authorization: 'Bearer tok' } });
  view.unmount();
  expect(revoke).toHaveBeenCalledWith('blob:brano');
});
