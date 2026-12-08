import { DEFAULT_REMINDERS, DEFAULT_SETTINGS, toDayNum } from '@fastself/core';
import { setDb } from '@/db';
import { kvGet, kvSet } from '@/db/repo/kv';
import type { AppSettings, Db } from '@/db/types';
import { freezeClock, setDevClock } from '@/lib/clock';
import { acceptSafety, getSettings, rehydrateSettings, resetLocalData, updateSettings } from '@/store/settings';
import { at, installTestDb } from '@/test/utils';

const DEC_2 = toDayNum(2026, 12, 2);
const FEB_8 = toDayNum(2027, 2, 8);
const NOV_30 = toDayNum(2026, 11, 30);

/** Every field differs from its default. */
const FULL: AppSettings = {
  practices: { orthodox: true, ramadan: true, nafila: true, ifOn: true },
  ifPlan: 14,
  strictness: 'riba',
  slavaId: 'nikola',
  allergies: ['gluten', 'jaja'],
  customAvoid: ['kivi', 'ljuta paprika'],
  diets: { vegetarian: true, vegan: false, halal: true },
  minor: true,
  city: 'bar',
  prayerMethod: 'mwl',
  offsets: { fajr: -2, maghrib: 3 },
  ramadanShift: 1,
  exceptions: { [DEC_2]: 'zdravlje', [FEB_8]: 'putovanje' },
  nafilaDays: { [NOV_30]: true },
  dayOverrides: { [DEC_2]: { orthodox: 'ulje', ifOn: false, reason: 'gost' }, [FEB_8]: { islamic: false, reason: '' } },
  onboarded: true,
  reminders: { evening: false, ramadan: true, window: false, ifEnd: true },
  safetyAcceptedAt: at('2026-11-30T21:15'),
};

/** What a new install reads: the defaults, not onboarded, the safety step not passed. */
const FRESH: AppSettings = {
  ...DEFAULT_SETTINGS,
  onboarded: false,
  reminders: DEFAULT_REMINDERS,
  safetyAcceptedAt: null,
};

/** An app restart: memory is gone, the same database is opened and read again. */
function restart(db: Db): AppSettings {
  setDb(db);
  rehydrateSettings();
  return getSettings();
}

const rows = <T>(db: Db, sql: string): T[] => db.all<T>(sql);

describe('settings persistence', () => {
  it('a fresh install has the default settings, is not onboarded and has not passed the safety step', () => {
    installTestDb();
    expect(getSettings()).toEqual(FRESH);
  });

  it('the reminder switches are stored on the phone and survive a restart', () => {
    const db = installTestDb();
    updateSettings({ reminders: { ...DEFAULT_REMINDERS, evening: false } });
    expect(JSON.parse(kvGet(db, 'reminders') ?? '{}')).toEqual({ ...DEFAULT_REMINDERS, evening: false });
    expect(restart(db).reminders).toEqual({ ...DEFAULT_REMINDERS, evening: false });
  });

  it('broken or partial stored reminder switches fall back to on', () => {
    const db = installTestDb();
    kvSet(db, 'reminders', '{oops');
    expect(restart(db).reminders).toEqual(DEFAULT_REMINDERS);
    kvSet(db, 'reminders', '{"window":false,"ifEnd":"no"}');
    expect(restart(db).reminders).toEqual({ ...DEFAULT_REMINDERS, window: false });
  });

  it('wiping the phone turns every reminder switch back on', () => {
    installTestDb();
    updateSettings({ reminders: { evening: false, ramadan: false, window: false, ifEnd: false } });
    resetLocalData();
    expect(getSettings().reminders).toEqual(DEFAULT_REMINDERS);
  });

  it('every field survives an app restart', () => {
    const db = installTestDb();
    updateSettings(FULL);
    expect(getSettings()).toEqual(FULL);
    expect(restart(db)).toEqual(FULL);
  });

  it('a patch changes only its keys', () => {
    const db = installTestDb();
    updateSettings(FULL);
    updateSettings({ city: 'plav', strictness: 'ulje' });
    expect(restart(db)).toEqual({ ...FULL, city: 'plav', strictness: 'ulje' });
  });

  it('keeps each part of the settings in its own table', () => {
    const db = installTestDb();
    updateSettings(FULL);

    expect(JSON.parse(kvGet(db, 'settings') ?? '')).toEqual({
      city: 'bar',
      prayerMethod: 'mwl',
      offsets: { fajr: -2, maghrib: 3 },
      ramadanShift: 1,
    });
    expect(kvGet(db, 'onboarded')).toBe('1');
    expect(kvGet(db, 'safety_accepted_at')).toBe(String(at('2026-11-30T21:15')));
    expect(
      rows<{ practice: string; active: number; settings: string }>(
        db,
        'SELECT practice, active, settings FROM practices ORDER BY practice',
      ).map((row) => ({ ...row, settings: JSON.parse(row.settings) as unknown })),
    ).toEqual([
      { practice: 'if', active: 1, settings: { ifPlan: 14 } },
      { practice: 'nafila', active: 1, settings: {} },
      { practice: 'orthodox', active: 1, settings: { strictness: 'riba', slavaId: 'nikola' } },
      { practice: 'ramadan', active: 1, settings: {} },
    ]);
    expect(rows(db, 'SELECT kind, code, deleted FROM allergies ORDER BY kind, code')).toEqual([
      { kind: 'allergen', code: 'gluten', deleted: 0 },
      { kind: 'allergen', code: 'jaja', deleted: 0 },
      { kind: 'custom', code: 'kivi', deleted: 0 },
      { kind: 'custom', code: 'ljuta paprika', deleted: 0 },
      { kind: 'diet', code: 'halal', deleted: 0 },
      { kind: 'diet', code: 'vegetarian', deleted: 0 },
    ]);
    expect(rows(db, 'SELECT day, kind, reason, deleted FROM day_marks ORDER BY day')).toEqual([
      { day: '2026-11-30', kind: 'nafila', reason: null, deleted: 0 },
      { day: '2026-12-02', kind: 'exception', reason: 'zdravlje', deleted: 0 },
      { day: '2027-02-08', kind: 'exception', reason: 'putovanje', deleted: 0 },
    ]);
    expect(rows(db, 'SELECT key, value FROM safety')).toEqual([{ key: 'minor', value: 1 }]);
  });

  it('removing an allergy soft-deletes its row and adding it back revives the same row', () => {
    const db = installTestDb();
    updateSettings({ allergies: ['gluten', 'jaja'] });
    const id = db.first<{ id: string }>("SELECT id FROM allergies WHERE code = 'gluten'")?.id;

    updateSettings({ allergies: ['jaja'] });
    expect(rows(db, "SELECT deleted FROM allergies WHERE code = 'gluten'")).toEqual([{ deleted: 1 }]);
    expect(restart(db).allergies).toEqual(['jaja']);

    updateSettings({ allergies: ['jaja', 'gluten'] });
    expect(rows(db, "SELECT id, deleted FROM allergies WHERE code = 'gluten'")).toEqual([{ id, deleted: 0 }]);
    expect([...restart(db).allergies].sort()).toEqual(['gluten', 'jaja']);
  });

  it('turning a diet or a custom word off removes it after a restart', () => {
    const db = installTestDb();
    updateSettings({ customAvoid: ['kivi'], diets: { vegetarian: false, vegan: true, halal: false } });
    updateSettings({ customAvoid: [], diets: { vegetarian: true, vegan: false, halal: false } });
    const settings = restart(db);
    expect(settings.customAvoid).toEqual([]);
    expect(settings.diets).toEqual({ vegetarian: true, vegan: false, halal: false });
  });

  it('turning a practice off keeps its options and reuses its row', () => {
    const db = installTestDb();
    updateSettings({
      practices: { ...DEFAULT_SETTINGS.practices, orthodox: true },
      strictness: 'ulje',
      slavaId: 'jovan',
    });
    updateSettings({ practices: DEFAULT_SETTINGS.practices });
    const settings = restart(db);
    expect(settings.practices.orthodox).toBe(false);
    expect(settings.strictness).toBe('ulje');
    expect(settings.slavaId).toBe('jovan');
    expect(rows(db, "SELECT active FROM practices WHERE practice = 'orthodox'")).toEqual([{ active: 0 }]);
  });

  it('changing an exception reason updates the row and clearing it soft-deletes', () => {
    const db = installTestDb();
    updateSettings({ exceptions: { [DEC_2]: 'zdravlje' } });
    updateSettings({ exceptions: { [DEC_2]: 'putovanje' } });
    expect(rows(db, 'SELECT day, reason, deleted FROM day_marks')).toEqual([
      { day: '2026-12-02', reason: 'putovanje', deleted: 0 },
    ]);
    updateSettings({ exceptions: {} });
    expect(rows(db, 'SELECT day, deleted FROM day_marks')).toEqual([{ day: '2026-12-02', deleted: 1 }]);
    expect(restart(db).exceptions).toEqual({});
  });

  it('an update that changes nothing keeps the same settings object and writes nothing', () => {
    const db = installTestDb();
    updateSettings({ city: 'bar' });
    const before = getSettings();
    const stamp = db.first<{ updated_at: number }>("SELECT updated_at FROM kv WHERE key = 'settings'");
    updateSettings({ city: 'bar', strictness: undefined });
    expect(getSettings()).toBe(before);
    expect(db.first("SELECT updated_at FROM kv WHERE key = 'settings'")).toEqual(stamp);
  });

  it('bad stored data falls back to defaults instead of crashing the start', () => {
    const db = installTestDb();
    kvSet(db, 'settings', '{"city":"atlantida","prayerMethod":"mwl","offsets":"x","ramadanShift":1');
    db.exec(
      "INSERT INTO practices (id, practice, active, settings, updated_at) VALUES ('p1', 'if', 1, '{\"ifPlan\":99}', 1)",
    );
    db.exec(
      "INSERT INTO practices (id, practice, active, settings, updated_at) VALUES ('p2', 'orthodox', 1, '{oops', 1)",
    );
    db.exec(
      "INSERT INTO day_marks (id, day, kind, reason, updated_at) VALUES ('d1', 'yesterday', 'exception', 'zdravlje', 1)",
    );
    expect(restart(db)).toEqual({
      ...FRESH,
      practices: { ...DEFAULT_SETTINGS.practices, orthodox: true, ifOn: true },
    });

    kvSet(db, 'settings', '{"city":"atlantida","prayerMethod":"mwl","offsets":"x","ramadanShift":1}');
    const settings = restart(db);
    expect(settings.city).toBe('podgorica'); // unknown city: default
    expect(settings.offsets).toEqual({ fajr: 0, maghrib: 0 }); // wrong type: default
    expect(settings.prayerMethod).toBe('mwl'); // valid values next to bad ones are kept
    expect(settings.ramadanShift).toBe(1);
  });

  it('an unknown allergen code is dropped alone; the other allergies stay', () => {
    const db = installTestDb();
    updateSettings({ allergies: ['gluten', 'soja'] });
    db.exec("INSERT INTO allergies (id, kind, code, updated_at) VALUES ('a9', 'allergen', 'from-a-newer-app', 1)");
    db.exec("INSERT INTO allergies (id, kind, code, updated_at) VALUES ('a8', 'diet', 'carnivore', 1)");
    const settings = restart(db);
    expect([...settings.allergies].sort()).toEqual(['gluten', 'soja']);
    expect(settings.diets).toEqual(DEFAULT_SETTINGS.diets);
  });

  it('an exception without a reason (synced from another device) reads as "drugo"', () => {
    const db = installTestDb();
    db.exec(
      "INSERT INTO day_marks (id, day, kind, reason, updated_at) VALUES ('d1', '2026-12-02', 'exception', NULL, 1)",
    );
    db.exec(
      "INSERT INTO day_marks (id, day, kind, reason, updated_at) VALUES ('d2', '2026-12-03', 'kaza_done', NULL, 1)",
    );
    expect(restart(db).exceptions).toEqual({ [DEC_2]: 'drugo' });
  });

  it('the newest row wins when a practice has two rows, and deleted rows are ignored', () => {
    const db = installTestDb();
    const insert = (id: string, practice: string, active: number, settings: string, at: number, deleted = 0) =>
      db.run('INSERT INTO practices (id, practice, active, settings, updated_at, deleted) VALUES (?, ?, ?, ?, ?, ?)', [
        id,
        practice,
        active,
        settings,
        at,
        deleted,
      ]);
    insert('a', 'if', 1, '{"ifPlan":12}', 100);
    insert('b', 'if', 0, '{"ifPlan":14}', 200);
    insert('c', 'if', 1, '{"ifPlan":16}', 300, 1);
    insert('d', 'ramadan', 1, '{}', 50, 1);
    const settings = restart(db);
    expect(settings.practices.ifOn).toBe(false);
    expect(settings.ifPlan).toBe(14);
    expect(settings.practices.ramadan).toBe(false);

    updateSettings({ ifPlan: 16 }); // the write goes to the row that was read (b), not to the stale one (a)
    expect(rows(db, "SELECT id, settings FROM practices WHERE practice = 'if' AND deleted = 0 ORDER BY id")).toEqual([
      { id: 'a', settings: '{"ifPlan":12}' },
      { id: 'b', settings: '{"ifPlan":16}' },
    ]);
    expect(restart(db).ifPlan).toBe(16);
  });
});

describe('safety acceptance (kv safety_accepted_at)', () => {
  const ACCEPTED = at('2026-12-02T16:30');

  afterEach(() => {
    freezeClock(null);
    setDevClock(null);
    jest.useRealTimers();
  });

  it('acceptSafety stores the app time on the phone and it survives a restart', () => {
    const db = installTestDb();
    freezeClock(ACCEPTED);

    acceptSafety();

    expect(getSettings().safetyAcceptedAt).toBe(ACCEPTED);
    expect(kvGet(db, 'safety_accepted_at')).toBe(String(ACCEPTED));
    expect(restart(db).safetyAcceptedAt).toBe(ACCEPTED);
  });

  it('acceptSafety follows the dev clock, not the real time', () => {
    installTestDb();
    jest.useFakeTimers({ now: Date.UTC(2026, 10, 24, 9, 0, 0) });
    setDevClock('2027-02-08T17:06');

    acceptSafety();

    expect(getSettings().safetyAcceptedAt).toBe(at('2027-02-08T17:06'));
  });

  it('accepting again records the later time', () => {
    const db = installTestDb();
    freezeClock(ACCEPTED);
    acceptSafety();
    freezeClock(ACCEPTED + 60_000);
    acceptSafety();
    expect(restart(db).safetyAcceptedAt).toBe(ACCEPTED + 60_000);
  });

  it('changes nothing else in the settings', () => {
    const db = installTestDb();
    updateSettings({ ...FULL, safetyAcceptedAt: null });
    freezeClock(ACCEPTED);
    acceptSafety();
    expect(restart(db)).toEqual({ ...FULL, safetyAcceptedAt: ACCEPTED });
  });

  it('no backfill: an install onboarded before the key existed reads as not accepted', () => {
    const db = installTestDb();
    kvSet(db, 'onboarded', '1');
    kvSet(db, 'settings', '{"city":"bar","prayerMethod":"mwl","offsets":{"fajr":0,"maghrib":0},"ramadanShift":0}');

    const settings = restart(db);

    expect(settings.onboarded).toBe(true);
    expect(settings.city).toBe('bar');
    expect(settings.safetyAcceptedAt).toBeNull();
    expect(kvGet(db, 'safety_accepted_at')).toBeNull(); // reading it does not write it
  });

  it.each(['', '0', '-5', '12.5', 'yes', 'null', '1e12', ' 1780000000000', '99999999999999999999'])(
    'a stored value that is not a positive whole number of ms (%j) reads as not accepted',
    (stored) => {
      const db = installTestDb();
      kvSet(db, 'safety_accepted_at', stored);
      expect(restart(db).safetyAcceptedAt).toBeNull();
    },
  );

  it('setting it back to null removes the key', () => {
    const db = installTestDb();
    freezeClock(ACCEPTED);
    acceptSafety();
    updateSettings({ safetyAcceptedAt: null });
    expect(kvGet(db, 'safety_accepted_at')).toBeNull();
    expect(restart(db).safetyAcceptedAt).toBeNull();
  });

  it('wiping the phone clears it, so the safety step is shown again', () => {
    const db = installTestDb();
    updateSettings({ onboarded: true });
    acceptSafety();

    resetLocalData();

    expect(getSettings()).toEqual(FRESH);
    expect(kvGet(db, 'safety_accepted_at')).toBeNull();
  });

  it('stays on the phone: nothing is queued for sync and the profile row is not touched', () => {
    const db = installTestDb();
    // A signed-in user with every sync consent on: any syncable write would land in the outbox.
    kvSet(db, 'auth_user_id', 'user-1');
    kvSet(db, 'consent_sync_practices', '1');
    kvSet(db, 'consent_sync_allergies', '1');
    kvSet(db, 'consent_sync_history', '1');
    updateSettings({ city: 'bar', allergies: ['gluten'] });
    db.run("UPDATE kv SET updated_at = 1 WHERE key = 'settings'"); // so that any later write to the row shows
    const profile = db.first("SELECT value, updated_at FROM kv WHERE key = 'settings'");
    const queued = rows(db, 'SELECT tbl, row_id FROM outbox');
    expect(queued).toHaveLength(1); // the allergy: the outbox is live in this setup

    freezeClock(ACCEPTED);
    acceptSafety();

    expect(rows(db, 'SELECT tbl, row_id FROM outbox')).toEqual(queued);
    // Sync sends the profile when this row's updated_at moves (src/sync/state.ts), so it must stay as it was.
    expect(db.first("SELECT value, updated_at FROM kv WHERE key = 'settings'")).toEqual(profile);
    expect(JSON.stringify(profile)).not.toContain('safety');
  });

  it('day overrides are stored in kv on the phone, survive a restart and are never queued', () => {
    const db = installTestDb();
    kvSet(db, 'auth_user_id', 'user-1');
    kvSet(db, 'consent_sync_practices', '1');
    kvSet(db, 'consent_sync_allergies', '1');
    kvSet(db, 'consent_sync_history', '1');
    const dayOverrides = { [DEC_2]: { orthodox: 'ulje' as const, reason: 'putovanje' } };
    updateSettings({ dayOverrides });
    expect(getSettings().dayOverrides).toEqual(dayOverrides);
    expect(JSON.parse(kvGet(db, 'day_overrides') ?? '')).toEqual(dayOverrides);
    expect(restart(db).dayOverrides).toEqual(dayOverrides);
    expect(rows(db, 'SELECT tbl, row_id FROM outbox')).toEqual([]);
    expect(rows(db, 'SELECT day FROM day_marks')).toEqual([]);
    updateSettings({ dayOverrides: {} });
    expect(kvGet(db, 'day_overrides')).toBeNull();
    expect(restart(db).dayOverrides).toEqual({});
  });

  it('a broken stored day is dropped alone', () => {
    const db = installTestDb();
    kvSet(
      db,
      'day_overrides',
      JSON.stringify({
        [DEC_2]: { orthodox: 'ulje', reason: '' },
        [FEB_8]: { orthodox: 'nesto', reason: '' },
        [NOV_30]: { ifOn: true, reason: '' },
        abc: { islamic: true, reason: '' },
      }),
    );
    expect(restart(db).dayOverrides).toEqual({ [DEC_2]: { orthodox: 'ulje', reason: '' } });
    kvSet(db, 'day_overrides', '{oops');
    expect(restart(db).dayOverrides).toEqual({});
  });

  it('wiping the phone clears the day overrides', () => {
    const db = installTestDb();
    updateSettings({ dayOverrides: { [DEC_2]: { islamic: true, reason: '' } } });
    resetLocalData();
    expect(getSettings().dayOverrides).toEqual({});
    expect(kvGet(db, 'day_overrides')).toBeNull();
  });
});
