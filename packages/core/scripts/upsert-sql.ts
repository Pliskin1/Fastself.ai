// Builds one idempotent upsert for public.rule_packs. Pack-agnostic: used by pack-sql and by the vaktija-times script (step 4).
export function upsertSql(id: string, version: string, data: unknown): string {
  const json = JSON.stringify(data);
  if (json.includes('$pack$')) throw new Error(`Pack ${id} contains the $pack$ delimiter`);
  const quote = (s: string): string => `'${s.replace(/'/g, "''")}'`;
  return [
    'insert into public.rule_packs (id, version, data)',
    `values (${quote(id)}, ${quote(version)}, $pack$${json}$pack$::jsonb)`,
    'on conflict (id) do update',
    '  set version = excluded.version, data = excluded.data, published_at = now();',
    '',
  ].join('\n');
}
