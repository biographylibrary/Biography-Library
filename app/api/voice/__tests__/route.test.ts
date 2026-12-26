import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const auth = vi.hoisted(() => vi.fn());
vi.mock('@/lib/server/onboarding-api-auth', () => ({ getAuthenticatedUser: auth }));
vi.mock('@/lib/server/service-client', () => ({ buildServiceClient: () => 'svc' }));
const clips = vi.hoisted(() => ({ readVoiceClip: vi.fn(), readVoiceClips: vi.fn() }));
vi.mock('@/lib/server/voice-clips', () => clips);

import { GET } from '@/app/api/voice/route';

const CLIP = '11111111-2222-3333-4444-555555555555';
const get = (query = '') => GET(new NextRequest(`https://app.test/api/voice${query}`));

beforeEach(() => {
  auth.mockReset().mockResolvedValue({ user: { id: 'u1' } });
  clips.readVoiceClip.mockReset().mockResolvedValue(new Blob(['OggS']));
  clips.readVoiceClips.mockReset().mockResolvedValue({ consent: null, clips: [] });
});

describe('GET /api/voice', () => {
  it('con «clip» dà l’audio del brano di chi lo chiede, senza lasciarlo in memoria', async () => {
    const res = await get(`?clip=${CLIP}`);
    expect(clips.readVoiceClip).toHaveBeenCalledWith('svc', 'u1', CLIP);
    expect(res.headers.get('Content-Type')).toBe('audio/ogg');
    expect(res.headers.get('Cache-Control')).toBe('private, no-store');
    expect(await res.text()).toBe('OggS');
  });

  it('un brano che non è suo, o un codice inventato, non esiste', async () => {
    clips.readVoiceClip.mockResolvedValue(null);
    expect((await get(`?clip=${CLIP}`)).status).toBe(404);
    clips.readVoiceClip.mockClear();
    expect((await get('?clip=../u2/x')).status).toBe(404);
    expect(clips.readVoiceClip).not.toHaveBeenCalled();
  });

  it('senza accesso niente audio; senza «clip» l’elenco di sempre', async () => {
    expect(await (await get()).json()).toEqual({ consent: null, clips: [] });
    auth.mockResolvedValue({ error: 'no', status: 401 });
    expect((await get(`?clip=${CLIP}`)).status).toBe(401);
  });
});
