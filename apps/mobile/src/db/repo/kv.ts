import type { Db } from '../types';

/** Every key of the `kv` table (docs/DATABASE.md §1). */
export type KvKey =
  | 'settings'
  | 'onboarded'
  | 'safety_accepted_at'
  | 'reminders'
  | 'day_overrides'
  | 'family'
  | 'install_id'
  | 'consent_ai'
  | 'consent_sync_practices'
  | 'consent_sync_allergies'
  | 'consent_sync_history'
  | 'last_sync_at'
  | 'auth_user_id'
  // Reference data downloaded from `rule_packs`: not user data, never synced, exported or sent.
  | 'ref_orthodox'
  | 'ref_islamic'
  | 'ref_vaktija'
  | 'ref_vaktija_times'
  | 'ref_meta';

export function kvGet(db: Db, key: KvKey): string | null {
  return db.first<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key])?.value ?? null;
}

export function kvSet(db: Db, key: KvKey, value: string): void {
  db.run(
    'INSERT INTO kv (key, value, updated_at) VALUES (?, ?, ?) ' +
      'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
    [key, value, Date.now()],
  );
}

export function kvDelete(db: Db, key: KvKey): void {
  db.run('DELETE FROM kv WHERE key = ?', [key]);
}
