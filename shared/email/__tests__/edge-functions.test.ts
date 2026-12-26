import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Reply = { data: unknown; error: { message: string } | null };
type Call = { table: string; filters: string[]; write?: Record<string, unknown> };

const calls: Call[] = [];
let tables: Record<string, Reply[]> = {};
const getUserById = vi.fn();

function query(table: string) {
  const call: Call = { table, filters: [] };
  calls.push(call);
  const chain: Record<string, unknown> = {};
  for (const name of ['select', 'eq', 'is', 'gte', 'lte', 'not', 'limit']) {
    chain[name] = (...args: unknown[]) => {
      call.filters.push(`${name}:${args.join(',')}`);
      return chain;
    };
  }
  for (const name of ['insert', 'update']) {
    chain[name] = (row: Record<string, unknown>) => {
      call.write = row;
      return chain;
    };
  }
  const reply = () => (call.write ? { data: null, error: null } : tables[table]?.shift() ?? { data: null, error: null });
  chain.maybeSingle = async () => reply();
  chain.then = (done: (value: Reply) => unknown) => Promise.resolve(reply()).then(done);
  return chain;
}

vi.mock('jsr:@supabase/functions-js/edge-runtime.d.ts', () => ({}));
vi.mock('npm:@supabase/supabase-js@2', () => ({
  createClient: () => ({ from: query, auth: { admin: { getUserById } } }),
}));

let env: Record<string, string | undefined> = {};
const sendMock = vi.fn();

/** Le Edge Function girano su Deno: qui si finge solo `Deno.serve` e si prende il gestore. */
async function load(name: string): Promise<(req: Request) => Promise<Response>> {
  let handler: ((req: Request) => Promise<Response>) | null = null;
  vi.stubGlobal('Deno', {
    env: { get: (key: string) => env[key] },
    serve: (fn: (req: Request) => Promise<Response>) => {
      handler = fn;
    },
  });
  vi.resetModules();
  const path = `../../../supabase/functions/${name}/index.ts`;
  await import(/* @vite-ignore */ path);
  return handler!;
}

beforeEach(() => {
  calls.length = 0;
  tables = {};
  env = {
    CRON_SECRET: 'segreto',
    RESEND_API_KEY: 're_test',
    RESEND_FROM_EMAIL: 'prova@example.com',
    SUPABASE_URL: 'https://example.com',
    SUPABASE_SERVICE_ROLE_KEY: 'x',
  };
  getUserById.mockReset().mockResolvedValue({ data: { user: { email: 'vera@example.com' } } });
  sendMock.mockReset().mockImplementation(async () => new Response('{"id":"1"}', { status: 200 }));
  vi.stubGlobal('fetch', sendMock);
});
afterEach(() => vi.unstubAllGlobals());

const sentTo = () => sendMock.mock.calls.map((c) => JSON.parse(String(c[1].body)).to[0]);
const writes = (table: string) => calls.filter((c) => c.table === table && c.write).map((c) => c.write);

describe('user-email-confirmed', () => {
  const confirm = (headers: Record<string, string> = {}) =>
    new Request('https://example.com', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        record: { id: 'u1', email: 'altro@example.com', email_confirmed_at: '2026-01-01' },
        old_record: { email_confirmed_at: null },
      }),
    });
  const signed = { 'x-webhook-secret': 'segreto' };
  const profile = { welcome_email_sent_at: null, language: 'it', account_status: 'waitlist' };

  it('rifiuta tutti se il segreto manca', async () => {
    env.CRON_SECRET = undefined;
    const handler = await load('user-email-confirmed');
    expect((await handler(confirm())).status).toBe(401);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('scrive all’indirizzo dell’account, non a quello del corpo', async () => {
    tables.profiles = [{ data: profile, error: null }];
    const handler = await load('user-email-confirmed');
    expect((await handler(confirm(signed))).status).toBe(200);
    expect(sentTo()).toEqual(['vera@example.com']);
    expect(writes('profiles')).toHaveLength(1);
  });

  it('non scrive a nessuno se il profilo non esiste', async () => {
    const handler = await load('user-email-confirmed');
    expect((await handler(confirm(signed))).status).toBe(200);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('senza chiave di Resend non segna l’email come inviata', async () => {
    env.RESEND_API_KEY = undefined;
    tables.profiles = [{ data: profile, error: null }];
    const handler = await load('user-email-confirmed');
    expect((await handler(confirm(signed))).status).toBe(500);
    expect(writes('profiles')).toHaveLength(0);
  });
});

describe('send-engagement-emails', () => {
  const run = async () => {
    const handler = await load('send-engagement-emails');
    return handler(new Request('https://example.com', { method: 'POST', headers: { authorization: 'Bearer segreto' } }));
  };
  const draft = {
    id: 'b1',
    title: 'Vita',
    user_id: 'u1',
    pdf_draft_started_at: '2026-01-01',
    pdf_draft_iteration: 2,
    profiles: { email: 'a@example.com', language: 'it' },
  };

  it('manda un avviso breve, nella lingua dell’autore, con il collegamento', async () => {
    tables.biographies = [{ data: [], error: null }, { data: [draft], error: null }];
    expect(await (await run()).json()).toEqual({ ok: true, g1Sent: 0, g2Sent: 1 });
    expect(writes('user_notifications')).toEqual([
      { user_id: 'u1', message: 'La bozza PDF della tua biografia è ancora da completare.', link: '/biography/b1/edit' },
    ]);
    expect(Object.keys(writes('biographies')[0]!)).toEqual(['pdf_draft_reminder_sent_at']);
  });

  it('lascia fuori biografie in pausa e account non attivi', async () => {
    await run();
    const reads = calls.filter((c) => c.table === 'biographies');
    expect(reads).toHaveLength(2);
    for (const read of reads) {
      expect(read.filters).toContain('eq:is_frozen,false');
      expect(read.filters).toContain('eq:profiles.account_status,active');
    }
  });

  it('senza chiave di Resend non segna nulla: il promemoria partirà un altro giorno', async () => {
    env.RESEND_API_KEY = undefined;
    tables.biographies = [{ data: [], error: null }, { data: [draft], error: null }];
    expect(await (await run()).json()).toEqual({ ok: true, g1Sent: 0, g2Sent: 0 });
    expect(writes('biographies')).toHaveLength(0);
    expect(writes('user_notifications')).toHaveLength(0);
  });

  it('non manda nulla durante la manutenzione', async () => {
    tables.site_settings = [{ data: { value: { enabled: true } }, error: null }];
    expect(await (await run()).json()).toEqual({ ok: true, skipped: 'maintenance' });
    expect(calls.some((c) => c.table === 'biographies')).toBe(false);
  });

  it('se la lettura non riesce lo dice, invece di rispondere che va tutto bene', async () => {
    tables.biographies = [{ data: null, error: { message: 'boom' } }];
    expect((await run()).status).toBe(500);
  });
});
