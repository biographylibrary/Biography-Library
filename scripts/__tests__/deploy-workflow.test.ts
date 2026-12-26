import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

/** Esegue davvero lo script SSH di deploy.yml, con docker, curl e git finti. */
let dir: string;
let script: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'deploy-'));
  mkdirSync(join(dir, 'bin'));
  writeFileSync(
    join(dir, '.env'),
    'NEXT_PUBLIC_SUPABASE_URL=https://p.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=k\nNEXT_PUBLIC_APP_URL=https://app.example.org\n'
  );
  script = readFileSync('.github/workflows/deploy.yml', 'utf8')
    .split('script: |\n')[1]
    .replace(/^ {12}/gm, '')
    .replaceAll('/opt/bl-app', dir)
    .replaceAll('/var/log', dir);
  // docker: scrive ogni comando; l'immagine in linea è «sha-vecchia», se NO_APP non è impostato.
  fake('docker', `echo "$*" >> "${dir}/calls"
case "$1" in
  inspect) [ -z "\${NO_APP:-}" ] && echo sha-vecchia || exit 1 ;;
  logs) echo "registro dell'avvio" ;;
esac`);
  // curl: risponde solo dopo che sono partiti ANSWERS_AT contenitori.
  fake('curl', `[ "$(grep -c '^run ' "${dir}/calls")" -ge "\${ANSWERS_AT:-1}" ]`);
  for (const name of ['git', 'sleep', 'systemctl', 'timeout']) fake(name, 'exit 0');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function fake(name: string, body: string) {
  writeFileSync(join(dir, 'bin', name), `#!/usr/bin/env bash\n${body}\n`);
  chmodSync(join(dir, 'bin', name), 0o755);
}

function deploy(env: Record<string, string> = {}) {
  const res = spawnSync('bash', ['-c', script], {
    env: { ...process.env, ...env, PATH: `${join(dir, 'bin')}:${process.env.PATH ?? ''}` },
    encoding: 'utf8',
  });
  const calls = existsSync(join(dir, 'calls')) ? readFileSync(join(dir, 'calls'), 'utf8').trim().split('\n') : [];
  return { status: res.status, out: res.stdout + res.stderr, calls };
}

describe('pubblicazione su Jelastic', () => {
  it('se l’app risponde pulisce le immagini senza toccare quella di riserva', () => {
    const { status, out, calls } = deploy();
    expect(status).toBe(0);
    expect(out).toContain('Deploy completato');
    expect(calls).toContain('tag sha-vecchia biography-library:previous');
    expect(calls.filter((c) => c.startsWith('run '))).toHaveLength(1);
    expect(calls).toContain('image prune -f');
  });

  it('se la versione nuova non risponde rimette quella di prima, fallisce e non pulisce', () => {
    const { status, out, calls } = deploy({ ANSWERS_AT: '2' });
    expect(status).toBe(1);
    expect(out).toContain('Rimessa in linea la versione di prima');
    expect(out).not.toContain('Deploy completato');
    expect(calls.slice(-3)[0]).toBe('rm -f bl-app');
    expect(calls.slice(-3)[1]).toBe('tag biography-library:previous biography-library');
    expect(calls.slice(-3)[2]).toMatch(/^run .* biography-library$/);
    expect(calls.join('\n')).not.toContain('prune');
    expect(readFileSync(join(dir, 'bl-deploy-failed.log'), 'utf8')).toContain('registro');
  });

  it('al primo avvio, senza una versione di prima, fallisce e basta', () => {
    const { status, calls } = deploy({ ANSWERS_AT: '9', NO_APP: '1' });
    expect(status).toBe(1);
    expect(calls.filter((c) => c.startsWith('run '))).toHaveLength(1);
  });

  it('con una chiave pubblica vuota si ferma prima di costruire', () => {
    writeFileSync(join(dir, '.env'), 'NEXT_PUBLIC_SUPABASE_URL=https://p.supabase.co\n');
    const { status, out, calls } = deploy();
    expect(status).toBe(1);
    expect(out).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY manca');
    expect(calls).toEqual([]);
  });
});
