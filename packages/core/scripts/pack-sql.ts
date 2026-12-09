// Writes supabase/migrations/2026120901_reference_packs.sql from the three core rule packs: pnpm --filter @fastself/core run pack-sql
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { upsertSql } from './upsert-sql';

const FILES = ['orthodox.v0.1.json', 'islamic.v0.1.json', 'vaktija.v0.1.json'];
const IDS = ['orthodox', 'islamic', 'vaktija'];
const OUT = resolve(process.cwd(), '../../supabase/migrations/2026120901_reference_packs.sql');

const statements = FILES.map((file) => {
  const data = JSON.parse(readFileSync(resolve(process.cwd(), 'rule-packs', file), 'utf8')) as {
    id?: unknown;
    version?: unknown;
  };
  if (typeof data.id !== 'string' || !IDS.includes(data.id))
    throw new Error(`${file}: unexpected id ${String(data.id)}`);
  if (typeof data.version !== 'string' || data.version === '') throw new Error(`${file}: missing version`);
  return upsertSql(data.id, data.version, data);
});

const header = [
  '-- Publishes the core reference packs in public.rule_packs from:',
  ...FILES.map((f) => `--   packages/core/rule-packs/${f}`),
  '-- Generated: JSON.stringify(JSON.parse(file)) embedded verbatim. Re-run the generator, do not hand-edit.',
  '-- Idempotent: safe to apply again on a database that already has the rows.',
  '',
  '',
].join('\n');

writeFileSync(OUT, header + statements.join('\n'));
console.log(`Wrote ${OUT}`);
