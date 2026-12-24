/** @vitest-environment jsdom */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { canReadAloud, readAloud, stopReading } from '@/lib/story/read-aloud';

const speech = vi.fn();
vi.mock('@/lib/auth-token', () => ({ fetchWithAgentAuth: (...a: unknown[]) => speech(...a) }));

const played: string[] = [];
let finish: () => void = () => {};
class FakeAudio {
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  src = '';
  pause() {}
  async play() {
    played.push(this.src.slice(0, 5));
    finish = () => this.onended?.();
  }
}

const ok = { ok: true, blob: async () => new Blob(['mp3']) };
const long = `${'Parole del racconto. '.repeat(12)}\n${'Altre parole ancora. '.repeat(40)}`;

describe('lettura con la voce di Echo', () => {
  beforeEach(() => {
    stopReading();
    played.length = 0;
    speech.mockReset().mockResolvedValue(ok);
    vi.stubGlobal('Audio', FakeAudio);
    URL.createObjectURL = () => 'blob:x';
    URL.revokeObjectURL = () => {};
  });

  it('si può ascoltare nelle quattro lingue, non in una senza voce', () => {
    for (const language of ['it', 'en', 'fr-CH', 'de-CH']) expect(canReadAloud(language)).toBe(true);
    expect(canReadAloud('pt')).toBe(false);
  });

  it('legge tutte le parti in ordine, poi finisce', async () => {
    const onStart = vi.fn();
    const onEnd = vi.fn();
    void readAloud(long, 'it-CH', { onStart, onEnd });
    await vi.waitFor(() => expect(played).toEqual(['data:', 'blob:']));
    // La seconda parte si prepara mentre si ascolta la prima.
    expect(speech).toHaveBeenCalledTimes(2);
    finish();
    await vi.waitFor(() => expect(played).toHaveLength(3));
    expect(onEnd).not.toHaveBeenCalled();
    finish();
    await vi.waitFor(() => expect(onEnd).toHaveBeenCalledWith(true));
    expect(onStart).toHaveBeenCalledTimes(1);
    const sent = speech.mock.calls.map(([, init]) => JSON.parse(init.body));
    expect(sent[0].language).toBe('it');
    expect(sent.map((part) => part.text).join(' ').split(/\s+/)).toEqual(long.trim().split(/\s+/));
  });

  it('«Ferma» interrompe senza riprendere', async () => {
    const onEnd = vi.fn();
    void readAloud(long, 'it', { onStart: vi.fn(), onEnd });
    await vi.waitFor(() => expect(played).toHaveLength(2));
    stopReading();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(played).toHaveLength(2);
    expect(onEnd).not.toHaveBeenCalled();
  });

  it('senza servizio e senza voci sul dispositivo lo dice', async () => {
    speech.mockResolvedValue({ ok: false });
    const onEnd = vi.fn();
    await readAloud('Ciao.', 'it', { onStart: vi.fn(), onEnd });
    expect(onEnd).toHaveBeenCalledWith(false);
  });
});
