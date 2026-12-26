import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';

/**
 * Schema di produzione in memoria: l'istantanea di supabase/baseline più tutte le migrazioni
 * successive, nell'ordine in cui si applicano (supabase/baseline/README.md). A differenza di
 * harness.ts non è riscritto a mano: serve a provare permessi, regole e trigger veri.
 */
const SUPABASE = join(process.cwd(), 'supabase');
const BASELINE_VERSION = '20261022000000';

/** Ciò che Supabase offre già pronto e l'istantanea dà per esistente. */
const PLATFORM = `
create role authenticated nologin;
create role anon nologin;
create role service_role nologin bypassrls;
create schema auth;
create schema extensions;
create schema storage;
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
create function auth.role() returns text language sql stable as $$
  select nullif(current_setting('request.jwt.claim.role', true), '')
$$;
grant usage on schema auth, public, storage to authenticated, anon, service_role;
alter default privileges in schema public grant all on tables to authenticated, anon, service_role;
alter default privileges in schema public grant all on sequences to authenticated, anon, service_role;
alter default privileges in schema public grant execute on functions to authenticated, anon, service_role;
create table auth.users (
  id uuid primary key, email text, encrypted_password text, raw_user_meta_data jsonb, last_sign_in_at timestamptz
);
create table auth.sessions (
  id uuid primary key, user_id uuid references auth.users (id) on delete cascade, updated_at timestamptz default now()
);
create table storage.buckets (
  id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]
);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name, '/') $$;
create publication supabase_realtime;
`;

/** PGlite non ha l'estensione vector né i comandi di psql: qui contano le colonne, non le ricerche per somiglianza. */
function forPglite(sql: string): string {
  return sql
    .replace(/^\\.*$/gm, '')
    .replace(/^CREATE EXTENSION.*$/gm, '')
    .replace(/(?:public\.)?vector\(3584\)/g, 'text');
}

export function migrationsAfterBaseline(): string[] {
  return readdirSync(join(SUPABASE, 'migrations'))
    .filter((file) => file.endsWith('.sql') && file > BASELINE_VERSION)
    .sort();
}

export const migrationSql = (file: string): string =>
  forPglite(readFileSync(join(SUPABASE, 'migrations', file), 'utf8'));

/** `before`: si ferma prima di quella migrazione, per provarla su dati già presenti. */
export async function createProductionSchema(options: { before?: string } = {}): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(PLATFORM);
  await db.exec(forPglite(readFileSync(join(SUPABASE, 'baseline', 'baseline_zurich_20261022.sql'), 'utf8')));
  await db.exec('reset all');
  for (const file of migrationsAfterBaseline()) {
    if (options.before && file >= options.before) break;
    try {
      await db.exec(migrationSql(file));
    } catch (err) {
      throw new Error(`${file}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return db;
}
