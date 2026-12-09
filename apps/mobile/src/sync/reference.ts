import { checkReferenceRow, REFERENCE_IDS, type ReferenceId } from '@fastself/core';
import { kvSet, type KvKey } from '@/db/repo/kv';
import { readReferenceMeta, REFERENCE_KEY, type ReferenceMeta } from '@/db/repo/reference';
import type { Db } from '@/db/types';
import { fetchReferenceData } from '@/lib/api';

// The download half of the rule pack cache (T46). It lives in sync, not in db/repo, so the database code never
// imports the network client: db/index.ts installs the cache through db/repo/reference.ts at every open.

/** Release builds ask the server once a day; dev builds once a minute. */
export const REFERENCE_GAP_MS = __DEV__ ? 60_000 : 24 * 60 * 60 * 1000;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

let refreshing = false;

/**
 * Downloads the rule packs whose server version differs from the one seen, and stores them for the next start.
 * Skips when a refresh is running or the last successful list request is younger than `gapMs`. A bad row only
 * updates `seen`, so it is not downloaded again until its version changes. Never throws, never installs a pack.
 */
export async function refreshReference(db: Db, now: number, gapMs: number): Promise<void> {
  if (refreshing) return;
  refreshing = true;
  try {
    const meta = readReferenceMeta(db);
    const age = now - meta.checkedAt;
    if (meta.checkedAt > 0 && age >= 0 && age < gapMs) return;
    const result = await fetchReferenceData({ ...meta.seen });
    if (!result.ok) return;
    const seen = { ...meta.seen };
    const writes: [KvKey, string][] = [];
    for (const row of result.data.rows) {
      if (!(REFERENCE_IDS as readonly string[]).includes(row.id)) continue;
      const id = row.id as ReferenceId;
      seen[id] = row.version;
      const data = row.data;
      const sameVersion = isObject(data) && data.version === row.version;
      if (sameVersion && checkReferenceRow(id, data)) writes.push([REFERENCE_KEY[id], JSON.stringify(data)]);
    }
    db.transaction(() => {
      for (const [key, value] of writes) kvSet(db, key, value);
      kvSet(db, 'ref_meta', JSON.stringify({ checkedAt: now, seen } satisfies ReferenceMeta));
    });
  } catch {
    // Try again at the next start.
  } finally {
    refreshing = false;
  }
}
