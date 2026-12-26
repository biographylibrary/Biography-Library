import { storedToArchiveMarkdown } from '@/lib/archive-markdown';
import { createSaveScheduler } from '@/lib/editor/save-scheduler';
import type { StoredSheet } from '@/lib/editor/sheet-store';
import { mergeSheets } from '@/lib/story/sheet';

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

export interface SheetAutosaveOptions {
  /** Il foglio com'è adesso sul server; `null` se la lettura non riesce. */
  read: () => Promise<StoredSheet | null>;
  /**
   * Scrive il foglio se sul server c'è ancora la versione `known`; `null` se nel frattempo è cambiata.
   * Con `leaving` la pagina sta per chiudersi e può non esserci il tempo di unire e riprovare.
   */
  write: (sheet: string, known: StoredSheet, leaving: boolean) => Promise<StoredSheet | null>;
  /** Falso in sola lettura: il database rifiuterebbe la scrittura, quindi non si segna né si invia niente. */
  canWrite: () => boolean;
  onStatus: (status: SaveStatus) => void;
  /** Il foglio aperto è cambiato: scritto dall'autore o unito a ciò che è stato scritto altrove. */
  onSheet: (sheet: string) => void;
}

export type SheetAutosave = ReturnType<typeof createSheetAutosave>;

/** Quante volte unire e riprovare, se qualcuno scrive nello stesso momento. */
const ATTEMPTS = 4;

/**
 * Salvataggio del foglio aperto. Una richiesta alla volta, così l'ultima versione arriva per ultima, e chi
 * chiama `flush` aspetta anche quella in corso. Il foglio si scrive solo sopra la versione che si conosce:
 * se è cambiato altrove («Racconta», Echo, un altro dispositivo) le novità entrano nel testo e si riprova.
 */
export function createSheetAutosave({ read, write, canWrite, onStatus, onSheet }: SheetAutosaveOptions) {
  let sheet = '';
  /** Ultimo testo conosciuto sul server: serve a distinguere le proprie modifiche da quelle altrui. */
  let base = '';
  /** `null` se la versione sul server non è più certa: prima di scrivere si rilegge. */
  let known: StoredSheet | null = null;
  /** L'ultimo testo inviato: se è quello che c'è sul server, è nostro anche se la risposta si è persa. */
  let attempted: string | null = null;
  let dirty = false;
  let held = false;
  let running: Promise<void> | null = null;
  let sent = 0;
  let confirmed = 0;
  const scheduler = createSaveScheduler(() => background());

  function markDirty() {
    if (!canWrite()) return;
    dirty = true;
    onStatus('unsaved');
    scheduler.schedule();
  }

  function adopt(latest: StoredSheet) {
    known = latest;
    // Un foglio ancora vuoto sul server è una biografia a capitoli mai convertita, non un testo cancellato.
    if (!latest.sheet.trim() || latest.sheet === base) return;
    if (latest.sheet === attempted) {
      base = latest.sheet;
      return;
    }
    const merged = mergeSheets(base, sheet, latest.sheet);
    base = latest.sheet;
    if (merged !== sheet) {
      sheet = merged;
      onSheet(merged);
    }
    if (merged !== latest.sheet) markDirty();
  }

  async function pull(): Promise<StoredSheet | null> {
    const latest = await read().catch(() => null);
    if (latest) adopt(latest);
    else known = null;
    return latest;
  }

  async function run(leaving: boolean): Promise<void> {
    for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
      const version = known ?? (await pull());
      if (!version) break;
      dirty = false;
      const order = (sent += 1);
      attempted = storedToArchiveMarkdown(sheet);
      const saved = await write(attempted, version, leaving).catch((err: unknown) => {
        // Può essere arrivato lo stesso: prima di riscrivere si rilegge.
        known = null;
        throw err;
      });
      if (saved) {
        // Alla chiusura due richieste possono incrociarsi: vale la risposta all'ultima inviata.
        if (order > confirmed) {
          confirmed = order;
          base = saved.sheet;
          known = saved;
        }
        return;
      }
      known = null;
    }
    throw new Error('not_saved');
  }

  async function save(leaving: boolean): Promise<void> {
    onStatus('saving');
    try {
      await run(leaving);
      onStatus(dirty ? 'unsaved' : 'saved');
    } catch (err) {
      dirty = true;
      onStatus('error');
      throw err;
    }
  }

  function start(leaving = false): Promise<void> {
    const before = running;
    const mine: Promise<void> = save(leaving).finally(async () => {
      await before?.catch(() => {});
      if (running === mine) running = null;
    });
    running = mine;
    return mine;
  }

  /** Salva senza che nessuno lo aspetti: l'esito è già nello stato mostrato. */
  function background(): void {
    if (held || !dirty || !canWrite()) return;
    if (running) void running.catch(() => {}).then(background);
    else void start().catch(() => {});
  }

  return {
    get sheet() {
      return sheet;
    },
    /** Parte dal foglio appena letto; `opened` è quello mostrato, diverso solo se arriva dai vecchi capitoli. */
    open(stored: StoredSheet, opened: string) {
      known = stored;
      attempted = null;
      base = opened;
      sheet = opened;
      dirty = false;
      onSheet(opened);
      onStatus('saved');
    },
    setSheet(next: string) {
      if (next === sheet || !canWrite()) return;
      sheet = next;
      onSheet(next);
      markDirty();
    },
    markDirty,
    background,
    /** Prima di un'azione: aspetta il salvataggio in corso e ripete finché restano modifiche. */
    async flush(): Promise<void> {
      while (running || dirty) {
        if (running) {
          await running.catch(() => {});
          continue;
        }
        if (!canWrite()) return;
        await start();
      }
    },
    /** Pagina nascosta o chiusa: può non esserci un dopo, quindi si invia subito senza mettersi in fila. */
    leave(closing: boolean): void {
      scheduler.cancel();
      if (held || !dirty || !canWrite()) return;
      void start(closing || running !== null).catch(() => {});
    },
    /** Porta nel testo aperto ciò che è stato scritto altrove. Falso se la lettura non riesce. */
    async catchUp(): Promise<boolean> {
      await running?.catch(() => {});
      const before = sent;
      const latest = await read().catch(() => null);
      // Un salvataggio partito intanto controlla da sé la versione: questa risposta è già vecchia.
      if (sent !== before) return true;
      if (latest) adopt(latest);
      else known = null;
      return latest !== null;
    },
    /** Mentre Echo scrive sul server, i salvataggi automatici aspettano. */
    hold(value: boolean) {
      held = value;
      if (!value && dirty) scheduler.schedule();
    },
  };
}
