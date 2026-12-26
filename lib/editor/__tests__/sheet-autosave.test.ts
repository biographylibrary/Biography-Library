import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSheetAutosave, type SaveStatus } from '@/lib/editor/sheet-autosave';
import type { StoredSheet } from '@/lib/editor/sheet-store';

/** Il server di prova: una riga, con la sua versione che cambia a ogni scrittura. */
function setup(initial = 'Uno.', opened = initial) {
  let row: StoredSheet = { sheet: initial, rev: 0, updatedAt: 'v0' };
  let version = 0;
  const gates: Array<() => void> = [];
  const state = { writable: true, offline: false, readFails: false, slow: false };
  const statuses: SaveStatus[] = [];
  const written: string[] = [];
  const put = (sheet: string, rev = row.rev) => {
    row = { sheet, rev, updatedAt: `v${(version += 1)}` };
    return row;
  };
  const read = vi.fn(async () => {
    if (state.readFails) throw new Error('offline');
    return row;
  });
  const write = vi.fn(async (sheet: string, known: StoredSheet, leaving: boolean) => {
    if (state.slow) await new Promise<void>((resolve) => gates.push(resolve));
    if (state.offline) throw new Error('offline');
    const same = leaving ? known.rev === row.rev : known.updatedAt === row.updatedAt;
    if (!same) return null;
    written.push(sheet);
    return put(sheet);
  });
  const onSheet = vi.fn();
  const saver = createSheetAutosave({
    read,
    write,
    canWrite: () => state.writable,
    onStatus: (s) => statuses.push(s),
    onSheet,
  });
  saver.open(row, opened);
  onSheet.mockClear();
  return { saver, state, statuses, written, read, write, put, onSheet, gates, server: () => row.sheet };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const settle = () => vi.advanceTimersByTimeAsync(0);

describe('salvataggio del foglio', () => {
  it('aprire non scrive niente', async () => {
    const { saver, write, statuses } = setup();
    await vi.advanceTimersByTimeAsync(20_000);
    await saver.flush();
    expect(write).not.toHaveBeenCalled();
    expect(statuses).toEqual(['saved']);
  });

  it('un invio aspetta il salvataggio in corso e ciò che si è scritto intanto', async () => {
    const { saver, state, gates, written } = setup();
    state.slow = true;
    saver.setSheet('Uno. Due.');
    await vi.advanceTimersByTimeAsync(2000);
    saver.setSheet('Uno. Due. Tre.');
    let done = false;
    const flushed = saver.flush().then(() => (done = true));
    await settle();
    expect(gates).toHaveLength(1);
    expect(done).toBe(false);
    gates[0]();
    await settle();
    expect(gates).toHaveLength(2);
    expect(done).toBe(false);
    gates[1]();
    await flushed;
    expect(written).toEqual(['Uno. Due.', 'Uno. Due. Tre.']);
  });

  it('un invio aspetta anche se non c’è altro da scrivere', async () => {
    const { saver, state, gates } = setup();
    state.slow = true;
    saver.setSheet('Due.');
    await vi.advanceTimersByTimeAsync(2000);
    let done = false;
    void saver.flush().then(() => (done = true));
    await settle();
    expect(done).toBe(false);
    gates[0]();
    await settle();
    expect(done).toBe(true);
  });

  it('se non riesce lo dice, ferma l’azione e poi riprova', async () => {
    const { saver, state, statuses, server } = setup();
    state.offline = true;
    saver.setSheet('Due.');
    await expect(saver.flush()).rejects.toThrow();
    expect(statuses.at(-1)).toBe('error');
    state.offline = false;
    saver.background();
    await settle();
    expect(server()).toBe('Due.');
    expect(statuses.at(-1)).toBe('saved');
  });

  it('in sola lettura non segna e non scrive', async () => {
    const { saver, state, statuses, write, onSheet } = setup();
    state.writable = false;
    saver.setSheet('Altro.');
    saver.markDirty();
    await vi.advanceTimersByTimeAsync(20_000);
    await saver.flush();
    saver.leave(true);
    expect(write).not.toHaveBeenCalled();
    expect(onSheet).not.toHaveBeenCalled();
    expect(statuses).toEqual(['saved']);
  });

  it('due editor aperti insieme: le parole di tutti e due restano', async () => {
    const { saver, put, server, onSheet } = setup('Uno.\n\nDue.');
    put('Uno, scritto altrove.\n\nDue.');
    saver.setSheet('Uno.\n\nDue, scritto qui.');
    await saver.flush();
    expect(server()).toBe('Uno, scritto altrove.\n\nDue, scritto qui.');
    expect(onSheet).toHaveBeenLastCalledWith('Uno, scritto altrove.\n\nDue, scritto qui.');
  });

  it('se cambia solo il resto della riga il testo aperto non si tocca', async () => {
    const { saver, put, server, onSheet } = setup();
    put('Uno.');
    saver.setSheet('Uno. Due.');
    onSheet.mockClear();
    await saver.flush();
    expect(server()).toBe('Uno. Due.');
    expect(onSheet).not.toHaveBeenCalled();
  });

  it('una scrittura riuscita con la risposta persa non raddoppia i paragrafi', async () => {
    const { saver, put, write, server } = setup();
    write.mockImplementationOnce(async (sheet) => {
      put(sheet);
      throw new Error('offline');
    });
    saver.setSheet('Uno, corretto.');
    await expect(saver.flush()).rejects.toThrow();
    saver.setSheet('Uno, corretto ancora.');
    await saver.flush();
    expect(server()).toBe('Uno, corretto ancora.');
  });

  it('il foglio nato dai vecchi capitoli non viene cancellato dal foglio vuoto del server', async () => {
    const { saver, put, server } = setup('', '# Infanzia\n\nTesto.');
    put('');
    saver.markDirty();
    expect(await saver.catchUp()).toBe(true);
    await saver.flush();
    expect(server()).toBe('# Infanzia\n\nTesto.');
  });

  it('se la rilettura non riesce non si scrive sopra a ciò che non si conosce', async () => {
    const { saver, state, put, write, server } = setup('Uno.');
    put('Uno.\n\nProposta di Echo.');
    state.readFails = true;
    expect(await saver.catchUp()).toBe(false);
    saver.markDirty();
    saver.leave(true);
    await settle();
    expect(write).not.toHaveBeenCalled();
    state.readFails = false;
    await saver.flush();
    expect(server()).toBe('Uno.\n\nProposta di Echo.');
  });

  it('mentre Echo scrive i salvataggi automatici aspettano', async () => {
    const { saver, write, server } = setup();
    saver.hold(true);
    saver.setSheet('Due.');
    await vi.advanceTimersByTimeAsync(5000);
    expect(write).not.toHaveBeenCalled();
    saver.hold(false);
    await vi.advanceTimersByTimeAsync(2000);
    expect(server()).toBe('Due.');
  });

  it('alla chiusura invia subito, senza aspettare quello in corso', async () => {
    const { saver, state, gates, write } = setup();
    state.slow = true;
    saver.setSheet('Due.');
    await vi.advanceTimersByTimeAsync(2000);
    saver.setSheet('Tre.');
    saver.leave(true);
    expect(write).toHaveBeenLastCalledWith('Tre.', expect.anything(), true);
    expect(gates).toHaveLength(2);
    gates.forEach((open) => open());
    await saver.flush();
  });
});
