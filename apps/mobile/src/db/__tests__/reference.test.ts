import {
  DEFAULT_SETTINGS,
  getCities,
  getVaktijaPack,
  parseIsoDate,
  prayerTimes,
  resetReferenceData,
  rulePackVersion,
  setReferenceData,
} from '@fastself/core';
import { buildExport } from '@/lib/export';
import { fetchReferenceData, type ReferenceRow } from '@/lib/api';
import { getDb, setDb, wipeLocalData } from '@/db';
import { kvGet, kvSet } from '@/db/repo/kv';
import { applyCachedReference } from '@/db/repo/reference';
import { refreshReference } from '@/sync/reference';
import { loadSettings } from '@/db/repo/settings';
import type { Db } from '@/db/types';
import { installTestDb } from '@/test/utils';

jest.mock('@/lib/api', () => ({
  ...jest.requireActual('@/lib/api'),
  fetchReferenceData: jest.fn(),
}));

const fetchRef = jest.mocked(fetchReferenceData);
const NOW = 1_800_000_000_000;
const GAP = 24 * 3600_000;

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

function newVaktija(version = '0.2') {
  const p = clone(getVaktijaPack());
  p.version = version;
  p.cities.push({ id: 'kotor', name: 'Kotor', lat: 42.4247, lng: 18.7712, src: p.cities[0]!.src });
  return p;
}

function table(vaktija: string, version = '1') {
  return {
    $comment: 't',
    id: 'vaktija-times',
    version,
    vaktija,
    from: '2026-12-01',
    days: 2,
    times: { podgorica: { izcg: [300, 400, 700, 800, 900, 1000, 301, 401, 701, 801, 901, 1001] } },
  };
}

const row = (id: string, version: string, data: unknown): ReferenceRow => ({ id, version, data });
const meta = (db: Db) =>
  JSON.parse(kvGet(db, 'ref_meta') ?? 'null') as { checkedAt: number; seen: Record<string, string> };
const serve = (rows: ReferenceRow[]) => fetchRef.mockResolvedValue({ ok: true, data: { rows } });

let db: Db;
beforeEach(() => {
  db = installTestDb();
  fetchRef.mockReset();
});
afterEach(() => resetReferenceData());

describe('applyCachedReference', () => {
  it('installs packs before settings load: a cached 12th city loads with a stored setting for it', () => {
    kvSet(db, 'ref_vaktija', JSON.stringify(newVaktija()));
    kvSet(db, 'settings', JSON.stringify({ ...DEFAULT_SETTINGS, city: 'kotor' }));
    setDb(db); // the first open of this database runs prepare()
    expect(getCities().map((c) => c.id)).toContain('kotor');
    expect(loadSettings(db).city).toBe('kotor');
    expect(rulePackVersion()).toBeTruthy();
  });

  it('skips broken cached values and keeps the bundled packs', () => {
    kvSet(db, 'ref_vaktija', '{not json');
    kvSet(db, 'ref_orthodox', JSON.stringify({ id: 'orthodox' }));
    kvSet(db, 'ref_meta', 'oops');
    expect(() => applyCachedReference(db)).not.toThrow();
    expect(getCities().map((c) => c.id)).not.toContain('kotor');
  });

  it('stores the times row but does not parse it at start, and uses it on the first prayerTimes call', () => {
    const base = prayerTimes(parseIsoDate('2026-12-01')!, 'podgorica', 'izcg');
    const version = getVaktijaPack().version;
    const text = JSON.stringify(table(version, '7'));
    kvSet(db, 'ref_vaktija_times', text);
    kvSet(db, 'ref_meta', JSON.stringify({ checkedAt: NOW, seen: { 'vaktija-times': '7' } }));
    const parse = jest.spyOn(JSON, 'parse');
    applyCachedReference(db);
    expect(parse.mock.calls.some(([t]) => t === text)).toBe(false);
    const used = prayerTimes(parseIsoDate('2026-12-01')!, 'podgorica', 'izcg');
    expect(parse.mock.calls.some(([t]) => t === text)).toBe(true);
    parse.mockRestore();
    expect(used.fajr).toBe(300);
    expect(used).not.toEqual(base);
  });

  it('ignores a times row that is not the version seen at start', () => {
    kvSet(db, 'ref_vaktija_times', JSON.stringify(table(getVaktijaPack().version, '8')));
    kvSet(db, 'ref_meta', JSON.stringify({ checkedAt: NOW, seen: { 'vaktija-times': '7' } }));
    applyCachedReference(db);
    expect(prayerTimes(parseIsoDate('2026-12-01')!, 'podgorica', 'izcg').fajr).not.toBe(300);
  });
});

describe('refreshReference', () => {
  it('downloads only changed versions and nothing twice', async () => {
    serve([row('vaktija', '0.2', newVaktija())]);
    await refreshReference(db, NOW, GAP);
    expect(fetchRef).toHaveBeenCalledWith({});
    expect(meta(db)).toEqual({ checkedAt: NOW, seen: { vaktija: '0.2' } });
    expect(JSON.parse(kvGet(db, 'ref_vaktija')!).version).toBe('0.2');
    // The gate is over, the server has nothing new: the request carries what was seen.
    serve([]);
    await refreshReference(db, NOW + GAP, GAP);
    expect(fetchRef).toHaveBeenLastCalledWith({ vaktija: '0.2' });
    expect(meta(db).checkedAt).toBe(NOW + GAP);
  });

  it('never installs a pack in the running session', async () => {
    serve([row('vaktija', '0.2', newVaktija())]);
    await refreshReference(db, NOW, GAP);
    expect(getCities().map((c) => c.id)).not.toContain('kotor');
  });

  it('holds the 24 hour gate, and runs one refresh at a time', async () => {
    serve([]);
    await refreshReference(db, NOW, GAP);
    await refreshReference(db, NOW + GAP - 1, GAP);
    expect(fetchRef).toHaveBeenCalledTimes(1);
    await refreshReference(db, NOW + GAP, GAP);
    expect(fetchRef).toHaveBeenCalledTimes(2);

    let release: () => void = () => undefined;
    fetchRef.mockReturnValueOnce(new Promise((resolve) => (release = () => resolve({ ok: true, data: { rows: [] } }))));
    const first = refreshReference(db, NOW + 5 * GAP, GAP);
    await refreshReference(db, NOW + 9 * GAP, GAP);
    expect(fetchRef).toHaveBeenCalledTimes(3);
    release();
    await first;
  });

  it.each(['offline', 'server'] as const)('leaves the cache and checkedAt as they were on %s', async (error) => {
    kvSet(db, 'ref_meta', JSON.stringify({ checkedAt: 5, seen: { vaktija: '0.1' } }));
    kvSet(db, 'ref_vaktija', 'cached');
    fetchRef.mockResolvedValue({ ok: false, error });
    await refreshReference(db, NOW, GAP);
    expect(meta(db)).toEqual({ checkedAt: 5, seen: { vaktija: '0.1' } });
    expect(kvGet(db, 'ref_vaktija')).toBe('cached');
  });

  it('never rejects, even when the request throws', async () => {
    fetchRef.mockRejectedValue(new Error('boom'));
    await expect(refreshReference(db, NOW, GAP)).resolves.toBeUndefined();
    expect(kvGet(db, 'ref_meta')).toBeNull();
  });

  it('keeps the old cache for a bad row, remembers its version, and ignores an unknown id', async () => {
    kvSet(db, 'ref_vaktija', 'old');
    serve([
      row('vaktija', '0.3', { ...newVaktija('0.3'), cities: 'x' }),
      row('orthodox', '9.9', { ...clone(getVaktijaPack()), id: 'orthodox', version: '1.0' }), // version mismatch
      row('nope', '1', { version: '1' }),
    ]);
    await refreshReference(db, NOW, GAP);
    expect(kvGet(db, 'ref_vaktija')).toBe('old');
    expect(kvGet(db, 'ref_orthodox')).toBeNull();
    expect(meta(db).seen).toEqual({ vaktija: '0.3', orthodox: '9.9' });
    expect(kvGet(db, 'ref_nope' as never)).toBeNull();
  });

  it('stores the times row without parsing it into the session', async () => {
    serve([row('vaktija-times', '3', table(getVaktijaPack().version, '3'))]);
    await refreshReference(db, NOW, GAP);
    expect(JSON.parse(kvGet(db, 'ref_vaktija_times')!).version).toBe('3');
    expect(prayerTimes(parseIsoDate('2026-12-01')!, 'podgorica', 'izcg').fajr).not.toBe(300);
  });
});

describe('reference keys are not user data', () => {
  it('stay out of the export, and a wipe removes them', () => {
    setReferenceData({});
    kvSet(db, 'ref_vaktija', 'SECRET-PACK');
    kvSet(db, 'ref_meta', '{}');
    expect(JSON.stringify(buildExport(db, NOW))).not.toContain('SECRET-PACK');
    expect(getDb()).toBe(db);
    wipeLocalData();
    expect(kvGet(db, 'ref_vaktija')).toBeNull();
    expect(kvGet(db, 'ref_meta')).toBeNull();
  });
});
