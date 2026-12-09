import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  FamilyShareSchema,
  decodeFamilyCode,
  encodeFamilyCode,
  familyShareOf,
} from '../../src/index';
import type { FamilyShare, Practices, Settings } from '../../src/index';

const LINK = 'fastself://porodica?k=';
// Independent of the code under test: Node's own encoder.
const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64url');
const fromB64 = (s: string) => Buffer.from(s, 'base64url').toString('utf8');
const hand = (obj: unknown) => 'FS1-' + b64(JSON.stringify(obj));

const combos: Practices[] = [];
for (let i = 0; i < 16; i++) {
  combos.push({ orthodox: !!(i & 1), ramadan: !!(i & 2), nafila: !!(i & 4), ifOn: !!(i & 8) });
}

const settingsFor = (i: number, p: Practices): Settings => ({
  ...DEFAULT_SETTINGS,
  practices: p,
  ifPlan: ([12, 14, 16] as const)[i % 3]!,
  strictness: (['voda', 'ulje', 'riba'] as const)[i % 3]!,
  city: (['podgorica', 'bijelo-polje', 'herceg-novi', 'ulcinj'] as const)[i % 4]!,
  prayerMethod: (['izcg', 'mwl', 'turkey', 'ummalqura'] as const)[i % 4]!,
  ramadanShift: ([-1, 0, 1] as const)[i % 3]!,
});

const sample = (name = 'Mama'): FamilyShare =>
  familyShareOf(settingsFor(5, { orthodox: true, ramadan: false, nafila: true, ifOn: true }), name);

describe('family code round trip', () => {
  it.each(combos.map((p, i) => [i, p] as const))('combination %i', (i, p) => {
    const s = familyShareOf(settingsFor(i, p), 'Baba Ana');
    const code = encodeFamilyCode(s);
    expect(decodeFamilyCode(code)).toEqual(s);
    expect(decodeFamilyCode(LINK + code)).toEqual(s);
    expect(decodeFamilyCode(LINK + encodeURIComponent(code) + '&utm=x')).toEqual(s);
    expect(decodeFamilyCode('fastself://porodica?x=1&k=' + code + '#frag')).toEqual(s);
    expect(decodeFamilyCode(`  \n${code.slice(0, 10)} \r\n${code.slice(10, 30)}\n ${code.slice(30)}\t\n`)).toEqual(s);
    expect(decodeFamilyCode(`\n  ${code}  \n`)).toEqual(s);
  });

  it('keeps Montenegrin letters and emoji', () => {
    for (const name of ['Čedo Ćirić šž Đ', 'đačić žuća', 'Ana 🌙', '🌙🌙🌙']) {
      const s = sample(name);
      const code = encodeFamilyCode(s);
      expect(decodeFamilyCode(code)?.name).toBe(name);
      expect(fromB64(code.slice(4))).toContain(name);
    }
  });

  it('uses only the base64url charset', () => {
    for (let i = 0; i < 16; i++) {
      expect(encodeFamilyCode(sample('Čćšžđ ' + i))).toMatch(/^FS1-[A-Za-z0-9_-]+$/);
    }
  });
});

describe('tampered and invalid input gives null', () => {
  const s = sample();
  const code = encodeFamilyCode(s);
  const payload = code.slice(4);

  it('a changed first payload character breaks the JSON', () => {
    // The first byte must be "{"; any other first character changes it.
    for (const c of ['A', 'e', 'z', '0', '_']) {
      if (c === payload[0]) continue;
      expect(decodeFamilyCode('FS1-' + c + payload.slice(1))).toBeNull();
    }
  });

  it('characters outside the alphabet give null', () => {
    for (const c of ['+', '/', '=', '*', '.', 'č', '%']) {
      for (const at of [0, 7, payload.length - 1]) {
        expect(decodeFamilyCode('FS1-' + payload.slice(0, at) + c + payload.slice(at + 1))).toBeNull();
      }
    }
    expect(decodeFamilyCode(code + '=')).toBeNull();
  });

  it('a single-character change in the payload never yields a different valid share silently of the wrong shape', () => {
    // Some changes (inside the name, for example) can still be a valid share, so the honest property
    // is: the result is null or passes the schema; it never throws.
    for (let at = 0; at < payload.length; at++) {
      const c = payload[at] === 'A' ? 'B' : 'A';
      const r = decodeFamilyCode('FS1-' + payload.slice(0, at) + c + payload.slice(at + 1));
      if (r !== null) expect(FamilyShareSchema.safeParse(r).success).toBe(true);
    }
  });

  it('a wrong prefix gives null', () => {
    expect(decodeFamilyCode('FS2-' + payload)).toBeNull();
    expect(decodeFamilyCode('fs1-' + payload)).toBeNull();
    expect(decodeFamilyCode(payload)).toBeNull();
    expect(decodeFamilyCode('FS1' + payload)).toBeNull();
  });

  it('a truncated code gives null', () => {
    // Cutting the closing "}" always breaks the JSON; 4k+1 lengths are rejected outright.
    for (const cut of [1, 2, 3, Math.floor(payload.length / 2)]) {
      expect(decodeFamilyCode(code.slice(0, code.length - cut))).toBeNull();
    }
  });

  it('empty and bare prefix give null', () => {
    expect(decodeFamilyCode('')).toBeNull();
    expect(decodeFamilyCode('   ')).toBeNull();
    expect(decodeFamilyCode('FS1-')).toBeNull();
  });

  it('a payload of length 4k+1 gives null', () => {
    expect(decodeFamilyCode('FS1-AAAAA')).toBeNull();
  });

  it('non-JSON and invalid UTF-8 give null', () => {
    expect(decodeFamilyCode('FS1-' + b64('not json'))).toBeNull();
    expect(decodeFamilyCode('FS1-' + b64('[]'))).toBeNull();
    expect(decodeFamilyCode('FS1-' + b64('null'))).toBeNull();
    const bad = (bytes: number[]) => 'FS1-' + Buffer.from(bytes).toString('base64url');
    expect(decodeFamilyCode(bad([0xff, 0xfe]))).toBeNull();
    expect(decodeFamilyCode(bad([0xc0, 0x80]))).toBeNull(); // overlong
    expect(decodeFamilyCode(bad([0xed, 0xa0, 0x80]))).toBeNull(); // surrogate
    expect(decodeFamilyCode(bad([0xf4, 0x90, 0x80, 0x80]))).toBeNull(); // above U+10FFFF
    expect(decodeFamilyCode(bad([0xe4, 0xb8]))).toBeNull(); // truncated
    expect(decodeFamilyCode(bad([0x80]))).toBeNull(); // stray continuation
  });

  it('JSON that fails the schema gives null', () => {
    expect(decodeFamilyCode(hand({ ...s, v: 2 }))).toBeNull();
    expect(decodeFamilyCode(hand({ ...s, name: 'x'.repeat(25) }))).toBeNull();
    expect(decodeFamilyCode(hand({ ...s, name: '' }))).toBeNull();
    expect(decodeFamilyCode(hand({ ...s, city: 'Lon don' }))).toBeNull();
    expect(decodeFamilyCode(hand({ ...s, ifPlan: 18 }))).toBeNull();
    expect(decodeFamilyCode(hand({ ...s, practices: undefined }))).toBeNull();
  });

  it('a link with another host or scheme gives null', () => {
    expect(decodeFamilyCode('fastself://other?k=' + code)).toBeNull();
    expect(decodeFamilyCode('fastself://porodica.evil.com?k=' + code)).toBeNull();
    expect(decodeFamilyCode('https://porodica?k=' + code)).toBeNull();
    expect(decodeFamilyCode('https://fastself.ai/porodica?k=' + code)).toBeNull();
    expect(decodeFamilyCode('fastself://porodica?x=' + code)).toBeNull();
    expect(decodeFamilyCode('fastself://porodica?k=%E0%A4%A')).toBeNull();
    expect(decodeFamilyCode('fastself://porodica')).toBeNull();
  });
});

describe('size limit', () => {
  it('input longer than 600 characters gives null', () => {
    const code = encodeFamilyCode(sample());
    expect(decodeFamilyCode(code + 'A'.repeat(600))).toBeNull();
    expect(decodeFamilyCode('A'.repeat(601))).toBeNull();
    // The limit is on the trimmed input, so surrounding whitespace does not count.
    expect(decodeFamilyCode(' '.repeat(1000) + code + '\n'.repeat(1000))).toEqual(sample());
  });

  it('the longest possible share as a link fits in 600 characters', () => {
    const all = { orthodox: true, ramadan: true, nafila: true, ifOn: true };
    const base = settingsFor(0, all);
    const longest: Settings = {
      ...base,
      ifPlan: 14,
      strictness: 'voda',
      city: 'herceg-novi',
      prayerMethod: 'ummalqura',
      ramadanShift: -1,
    };
    const link = (name: string) => LINK + encodeURIComponent(encodeFamilyCode(familyShareOf(longest, name)));
    const two = link('č'.repeat(24));
    const three = link('€'.repeat(24)); // 3-byte characters are the true worst case
    const emoji = link('🌙'.repeat(12));
    expect(two.length).toBeLessThanOrEqual(600);
    expect(three.length).toBeLessThanOrEqual(600);
    expect(emoji.length).toBeLessThanOrEqual(600);
    for (const l of [two, three, emoji]) expect(decodeFamilyCode(l)).not.toBeNull();
    expect(Math.max(two.length, three.length, emoji.length)).toBeGreaterThan(0);
  });
});

describe('private fields never enter a code', () => {
  const WORD = 'zlatnikovac';
  const REASON = 'tajni razlog ljekar';
  const full: Settings = {
    ...DEFAULT_SETTINGS,
    practices: { orthodox: true, ramadan: true, nafila: true, ifOn: true },
    slavaId: 'nikola',
    allergies: ['gluten', 'susam'],
    customAvoid: [WORD],
    diets: { vegetarian: true, vegan: true, halal: true },
    minor: true,
    offsets: { fajr: 7, maghrib: -4 },
    exceptions: { 20000: 'zdravlje' },
    nafilaDays: { 20001: true },
    dayOverrides: { 20002: { islamic: false, reason: REASON } },
  };
  const keysOf = (v: unknown, out = new Set<string>()): Set<string> => {
    if (Array.isArray(v)) v.forEach((x) => keysOf(x, out));
    else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        out.add(k);
        keysOf(x, out);
      }
    }
    return out;
  };

  it('has exactly the share keys and no private text', () => {
    const code = encodeFamilyCode(familyShareOf(full, 'Tata'));
    const json = fromB64(code.slice(4));
    expect([...keysOf(JSON.parse(json))].sort()).toEqual(
      [
        'v',
        'name',
        'practices',
        'orthodox',
        'ramadan',
        'nafila',
        'ifOn',
        'ifPlan',
        'strictness',
        'city',
        'prayerMethod',
        'ramadanShift',
      ].sort(),
    );
    expect(json).not.toContain(WORD);
    expect(json).not.toContain(REASON);
    expect(code).not.toContain(WORD);
  });

  it('a hand-made code with extra keys decodes without them', () => {
    const s = sample();
    const r = decodeFamilyCode(
      hand({ ...s, allergies: ['gluten'], minor: true, practices: { ...s.practices, extra: 1 } }),
    );
    expect(r).toEqual(s);
    expect(JSON.stringify(r)).not.toContain('allergies');
  });

  it('encode ignores extra keys of an object passed in', () => {
    const dirty = { ...sample(), allergies: ['gluten'] } as unknown as FamilyShare;
    expect(Object.keys(JSON.parse(fromB64(encodeFamilyCode(dirty).slice(4)))).sort()).not.toContain('allergies');
  });
});

describe('never throws', () => {
  it('on random strings', () => {
    let seed = 123456789;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_=+/ \n%:?&#čšđ🌙{}"';
    const good = encodeFamilyCode(sample());
    for (let n = 0; n < 500; n++) {
      const len = Math.floor(rnd() * 120);
      let t = '';
      for (let i = 0; i < len; i++) t += pool[Math.floor(rnd() * pool.length)];
      const variants = [t, 'FS1-' + t, LINK + t, good.slice(0, Math.floor(rnd() * good.length)) + t];
      for (const v of variants) {
        expect(() => decodeFamilyCode(v)).not.toThrow();
      }
    }
    expect(() => decodeFamilyCode(undefined as unknown as string)).not.toThrow();
    expect(() => decodeFamilyCode('\ud800')).not.toThrow();
  });
});
