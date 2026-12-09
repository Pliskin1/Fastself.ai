import {
  parsePrayerTable,
  resetReferenceData,
  setPrayerTable,
  setReferenceData,
  type PrayerTable,
  type ReferenceId,
} from '@fastself/core';
import type { Db } from '../types';
import { kvGet, type KvKey } from './kv';

// Rule packs downloaded from the public `rule_packs` table (T46). They are reference data, not user data: the
// keys below are not in any sync group or in the export. A pack downloaded in a session is installed at the next
// start, so a running session never changes its rules halfway. The download is in sync/reference.ts, so this file
// (imported by db/index.ts) never imports the network client.

export type ReferenceMeta = { checkedAt: number; seen: Record<string, string> };

/** The pack keys that applyCachedReference installs. */
type PackId = 'orthodox' | 'islamic' | 'vaktija';
const PACK_IDS: readonly PackId[] = ['orthodox', 'islamic', 'vaktija'];

/** The kv key of each reference row. */
export const REFERENCE_KEY: Readonly<Record<ReferenceId, KvKey>> = {
  orthodox: 'ref_orthodox',
  islamic: 'ref_islamic',
  vaktija: 'ref_vaktija',
  'vaktija-times': 'ref_vaktija_times',
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readJson(db: Db, key: KvKey): unknown {
  try {
    const text = kvGet(db, key);
    return text === null ? undefined : (JSON.parse(text) as unknown);
  } catch {
    return undefined;
  }
}

/** The refresh bookkeeping in kv `ref_meta`; a missing or broken value gives an empty one. */
export function readReferenceMeta(db: Db): ReferenceMeta {
  const raw = readJson(db, 'ref_meta');
  const meta: ReferenceMeta = { checkedAt: 0, seen: {} };
  if (!isObject(raw)) return meta;
  if (typeof raw.checkedAt === 'number' && Number.isFinite(raw.checkedAt)) meta.checkedAt = raw.checkedAt;
  if (isObject(raw.seen)) {
    for (const [id, version] of Object.entries(raw.seen)) if (typeof version === 'string') meta.seen[id] = version;
  }
  return meta;
}

/**
 * Installs the cached packs: bundled packs first, then each cached one that passes the core checks. The table of
 * times is not parsed here (it is large): core calls the loader on the first `prayerTimes` call, and the loader
 * uses the table only if it is the version seen at this start. Never throws; a broken value is skipped.
 */
export function applyCachedReference(db: Db): void {
  try {
    resetReferenceData();
    const packs: Partial<Record<PackId, unknown>> = {};
    for (const id of PACK_IDS) {
      const value = readJson(db, REFERENCE_KEY[id]);
      if (value !== undefined) packs[id] = value;
    }
    setReferenceData(packs);
    const startVersion = readReferenceMeta(db).seen['vaktija-times'];
    setPrayerTable((): PrayerTable | null => {
      try {
        if (startVersion === undefined) return null;
        const table = parsePrayerTable(readJson(db, 'ref_vaktija_times'));
        return table && table.version === startVersion ? table : null;
      } catch {
        return null;
      }
    });
  } catch {
    // The bundled packs stay.
  }
}
