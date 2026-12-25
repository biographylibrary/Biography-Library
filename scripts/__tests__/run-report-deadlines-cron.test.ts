import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = join(process.cwd(), 'scripts', 'run-report-deadlines-cron.sh');
let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'deadlines-cron-'));
  writeFileSync(join(dir, '.env'), 'CRON_SECRET=test-secret\n');
  mkdirSync(join(dir, 'bin'));
  // Finto curl: conserva ciò che riceve dopo -d e risponde 200.
  writeFileSync(join(dir, 'bin', 'curl'), `#!/usr/bin/env bash
while [[ $# -gt 0 ]]; do [[ "$1" == "-d" ]] && printf '%s' "$2" > "${dir}/payload"; shift; done
printf '{"ok":true}\\n200'
`);
  chmodSync(join(dir, 'bin', 'curl'), 0o755);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function run(folders: string[] | null) {
  if (folders) for (const f of folders) mkdirSync(join(dir, 'copie', f), { recursive: true });
  execFileSync('bash', [SCRIPT], {
    env: {
      ...process.env,
      ENV_FILE: join(dir, '.env'),
      APP_URL: 'http://127.0.0.1:9',
      BACKUP_DIR: join(dir, 'copie'),
      PATH: `${join(dir, 'bin')}:${process.env.PATH ?? ''}`,
    },
  });
  return JSON.parse(readFileSync(join(dir, 'payload'), 'utf8'));
}

describe('run-report-deadlines-cron.sh', () => {
  it('manda la copia completa più recente, non quella interrotta', () => {
    expect(run(['20261224T024000Z', '20261225T024000Z', '.incomplete-20261226T024000Z', 'vecchie']))
      .toEqual({ lastBackup: '20261225T024000Z' });
  });

  it('senza copie, o senza la cartella, manda null e non si ferma', () => {
    expect(run(null)).toEqual({ lastBackup: null });
    expect(run(['.incomplete-20261226T024000Z'])).toEqual({ lastBackup: null });
  });
});
