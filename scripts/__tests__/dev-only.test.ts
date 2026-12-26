import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Un indirizzo che contiene il progetto di produzione ma non porta da nessuna parte. */
const FAKE_PRODUCTION = 'http://127.0.0.1:9/frycyhvhuifznxzamenn';

describe('script con dati di prova', () => {
  it.each(['seed-demo-catalog.mjs', 'seed-test-biography.mjs'])('%s si ferma se .env.local punta alla produzione', (script) => {
    const dir = mkdtempSync(join(tmpdir(), 'dev-only-'));
    try {
      writeFileSync(join(dir, '.env.local'), `NEXT_PUBLIC_SUPABASE_URL=${FAKE_PRODUCTION}\nSUPABASE_SERVICE_ROLE_KEY=finta\n`);
      const env = { ...process.env };
      delete env.NEXT_PUBLIC_SUPABASE_URL;
      const res = spawnSync(process.execPath, [join(process.cwd(), 'scripts', script)], { cwd: dir, env, encoding: 'utf8' });
      expect(res.status).toBe(1);
      expect(res.stderr).toContain('Fermo: .env.local punta al database di produzione');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
