import { chmodSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'cron-post-'));
  mkdirSync(join(dir, 'bin'));
  writeFileSync(join(dir, '.env'), 'CRON_SECRET="test-secret"\n');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function run(script: string, curl = `printf '{"ok":true}\\n200'`) {
  writeFileSync(join(dir, 'bin', 'curl'), `#!/usr/bin/env bash\nprintf '%s\\n' "$@" > "${dir}/args"\n${curl}\n`);
  chmodSync(join(dir, 'bin', 'curl'), 0o755);
  const res = spawnSync('bash', [join('scripts', script)], {
    env: {
      ...process.env,
      ENV_FILE: join(dir, '.env'),
      APP_URL: 'http://127.0.0.1:9',
      PATH: `${join(dir, 'bin')}:${process.env.PATH ?? ''}`,
    },
    encoding: 'utf8',
  });
  return { ...res, args: readFileSync(join(dir, 'args'), 'utf8').split('\n') };
}

describe('cron-post.sh', () => {
  it.each([
    ['run-ai-rate-limits-cleanup-cron.sh', 'ai-rate-limits-cleanup', '540'],
    ['run-analysis-jobs-cron.sh', 'analysis-jobs', '540'],
    ['run-archive-package-cron.sh', 'archive-packages', '3600'],
  ])('%s chiama la sua rotta con il segreto e un tempo massimo', (script, route, seconds) => {
    const { status, args } = run(script);
    expect(status).toBe(0);
    expect(args).toContain(`http://127.0.0.1:9/api/cron/${route}`);
    expect(args).toContain('Authorization: Bearer test-secret');
    expect(args[args.indexOf('--max-time') + 1]).toBe(seconds);
    expect(args).not.toContain('-d');
  });

  it('le email di promemoria vanno al progetto Supabase scritto nel .env del server', () => {
    writeFileSync(join(dir, '.env'), 'CRON_SECRET=test-secret\nNEXT_PUBLIC_SUPABASE_URL="https://p.supabase.co/"\n');
    const { status, args } = run('run-engagement-cron.sh');
    expect(status).toBe(0);
    expect(args).toContain('https://p.supabase.co/functions/v1/send-engagement-emails');
  });

  it('esce con errore, e lo scrive, se la risposta non è 200 o non arriva', () => {
    const bad = run('run-analysis-jobs-cron.sh', `printf '{"error":"boom"}\\n500'`);
    expect(bad.status).toBe(1);
    expect(bad.stdout).toContain('HTTP 500 body: {"error":"boom"}');

    const none = run('run-analysis-jobs-cron.sh', 'exit 28');
    expect(none.status).toBe(1);
    expect(none.stdout).toContain('ERROR: no answer from http://127.0.0.1:9/api/cron/analysis-jobs');
  });
});

describe('lavori pianificati', () => {
  const guide = readFileSync('DEPLOYMENT.md', 'utf8');

  it('ogni script è eseguibile e nella tabella di DEPLOYMENT.md', () => {
    for (const file of readdirSync('scripts').filter((f) => /^run-.*-cron\.sh$/.test(f))) {
      expect(statSync(join('scripts', file)).mode & 0o111, file).toBe(0o111);
      expect(guide, file).toContain(`\`${file}\``);
    }
  });

  it('ogni rotta usa cronRoute ed è nella tabella', () => {
    for (const route of readdirSync('app/api/cron')) {
      expect(readFileSync(join('app/api/cron', route, 'route.ts'), 'utf8'), route).toContain('cronRoute(');
      expect(guide, route).toContain(`/api/cron/${route}`);
    }
  });
});
