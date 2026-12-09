import { DEFAULT_SETTINGS, encodeFamilyCode, familyShareOf } from '@fastself/core';
import type { Settings } from '@fastself/core';
import { FAMILY_MAX, loadFamily, saveFamily } from '@/db/repo/family';
import { kvGet, kvSet } from '@/db/repo/kv';
import type { Db } from '@/db/types';
import { freezeClock } from '@/lib/clock';
import { buildExport } from '@/lib/export';
import { addFamilyMember, familyStore, rehydrateFamily, removeFamilyMember } from '@/store/family';
import { resetLocalData } from '@/store/settings';
import { at, installTestDb } from '@/test/utils';

const settings = (patch: Partial<Settings> = {}): Settings => ({
  ...DEFAULT_SETTINGS,
  practices: { orthodox: true, ramadan: false, nafila: false, ifOn: true },
  ...patch,
});
const codeOf = (name: string, patch: Partial<Settings> = {}) => encodeFamilyCode(familyShareOf(settings(patch), name));
const members = () => familyStore().getState().members;
const outbox = (db: Db) => db.all<{ tbl: string }>('SELECT tbl FROM outbox');

let db: Db;
beforeEach(() => {
  db = installTestDb();
  rehydrateFamily();
  freezeClock(at('2026-12-09T18:00'));
});
afterAll(() => freezeClock(null));

describe('family members', () => {
  it('adds a member from a code or a link and keeps him after a restart', () => {
    const mama = addFamilyMember(codeOf('Mama', { city: 'bar' }));
    expect(mama).toMatchObject({ name: 'Mama', addedAt: at('2026-12-09T18:00') });
    expect(mama!.share.city).toBe('bar');
    const tata = addFamilyMember(`  fastself://porodica?k=${codeOf('Tata')}\n`);
    expect(tata?.name).toBe('Tata');
    rehydrateFamily();
    expect(members().map((m) => m.name)).toEqual(['Mama', 'Tata']);
    expect(loadFamily(db)).toEqual(members());
  });

  it('returns null for an invalid code and stores nothing', () => {
    const code = codeOf('Mama');
    for (const bad of ['', 'hello', code.slice(0, -3), `FS2-${code.slice(4)}`]) {
      expect(addFamilyMember(bad)).toBeNull();
    }
    expect(members()).toEqual([]);
    expect(kvGet(db, 'family')).toBeNull();
  });

  it('a code with a name already in the list replaces the older share and keeps id and place', () => {
    const first = addFamilyMember(codeOf('Mama', { city: 'bar' }))!;
    addFamilyMember(codeOf('Tata'));
    freezeClock(at('2026-12-10T08:00'));
    const again = addFamilyMember(codeOf('mama', { city: 'ulcinj' }))!;
    expect(again.id).toBe(first.id);
    expect(members().map((m) => [m.name, m.share.city])).toEqual([
      ['mama', 'ulcinj'],
      ['Tata', 'podgorica'],
    ]);
    expect(members()[0]!.addedAt).toBe(at('2026-12-10T08:00'));
  });

  it('holds at most 12; a new name is refused when full, a known name still replaces', () => {
    for (let i = 1; i <= FAMILY_MAX; i++) expect(addFamilyMember(codeOf(`Član ${i}`))).not.toBeNull();
    expect(addFamilyMember(codeOf('Novi'))).toBeNull();
    expect(addFamilyMember(codeOf('Član 3', { city: 'plav' }))?.share.city).toBe('plav');
    expect(members()).toHaveLength(FAMILY_MAX);
  });

  it('removes a member; removing an unknown id changes nothing', () => {
    const mama = addFamilyMember(codeOf('Mama'))!;
    addFamilyMember(codeOf('Tata'));
    removeFamilyMember('nope');
    removeFamilyMember(mama.id);
    expect(members().map((m) => m.name)).toEqual(['Tata']);
    removeFamilyMember(members()[0]!.id);
    expect(kvGet(db, 'family')).toBeNull();
  });

  it('is never queued for sync and stays out of the export', () => {
    addFamilyMember(codeOf('Mama'));
    expect(outbox(db).length).toBe(0);
    const file = JSON.stringify(buildExport(db, at('2026-12-09T18:00')));
    expect(file).not.toContain('Mama');
    expect(file).not.toContain('family');
  });

  it('is cleared by "Obriši podatke sa telefona"', () => {
    addFamilyMember(codeOf('Mama'));
    resetLocalData();
    expect(members()).toEqual([]);
    expect(loadFamily(db)).toEqual([]);
  });

  it('reading leaves out broken entries and survives broken JSON', () => {
    const good = addFamilyMember(codeOf('Mama'))!;
    kvSet(
      db,
      'family',
      JSON.stringify([
        good,
        { ...good, id: 'x', share: { ...good.share, allergies: ['gluten'] } },
        { id: 'y' },
        7,
        good,
      ]),
    );
    const read = loadFamily(db);
    expect(read.map((m) => m.id)).toEqual([good.id, 'x']);
    expect(Object.keys(read[1]!.share)).not.toContain('allergies');
    kvSet(db, 'family', '{not json');
    expect(loadFamily(db)).toEqual([]);
    saveFamily(db, []);
    expect(kvGet(db, 'family')).toBeNull();
  });
});
