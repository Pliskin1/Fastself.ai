import { FamilyShareSchema } from './share';
import type { FamilyShare } from '../types';

/**
 * Family code: a SNAPSHOT of the shareable fields of one person's practices, made on the phone (no server).
 * Format: "FS1-" + base64url (RFC 4648 section 5, no padding) of the UTF-8 JSON of a FamilyShare.
 * It does not follow later changes: after the practices change, the person sends a new code.
 * The "FS1-" version prefix leaves room for a server-backed "FS2-" later.
 *
 * Base64url and UTF-8 are written by hand: core runs on Hermes and in the Deno edge bundle, so
 * TextEncoder, TextDecoder, btoa, atob and Buffer are not used.
 */

const PREFIX = 'FS1-';
const MAX_INPUT = 600;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const REVERSE: Record<string, number> = {};
for (let i = 0; i < ALPHABET.length; i++) REVERSE[ALPHABET.charAt(i)] = i;

function utf8Encode(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    // for..of yields whole code points; a lone surrogate comes out as itself and is encoded as U+FFFD
    let cp = ch.codePointAt(0)!;
    if (cp >= 0xd800 && cp <= 0xdfff) cp = 0xfffd;
    if (cp < 0x80) out.push(cp);
    else if (cp < 0x800) out.push(0xc0 | (cp >> 6), 0x80 | (cp & 63));
    else if (cp < 0x10000) out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    else out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
  }
  return out;
}

/** Strict: returns null on a stray continuation byte, truncation, overlong form, surrogate or > U+10FFFF. */
function utf8Decode(b: number[]): string | null {
  let s = '';
  let i = 0;
  while (i < b.length) {
    const c = b[i]!;
    let need = 0;
    let cp = 0;
    let min = 0;
    if (c < 0x80) {
      s += String.fromCharCode(c);
      i++;
      continue;
    } else if (c >= 0xc2 && c <= 0xdf) {
      need = 1;
      cp = c & 0x1f;
      min = 0x80;
    } else if (c >= 0xe0 && c <= 0xef) {
      need = 2;
      cp = c & 0x0f;
      min = 0x800;
    } else if (c >= 0xf0 && c <= 0xf4) {
      need = 3;
      cp = c & 0x07;
      min = 0x10000;
    } else return null;
    for (let k = 1; k <= need; k++) {
      const x = b[i + k];
      if (x === undefined || (x & 0xc0) !== 0x80) return null;
      cp = (cp << 6) | (x & 0x3f);
    }
    if (cp < min || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return null;
    s += String.fromCodePoint(cp);
    i += need + 1;
  }
  return s;
}

function b64urlEncode(b: number[]): string {
  let out = '';
  for (let i = 0; i < b.length; i += 3) {
    const b0 = b[i]!;
    const b1 = b[i + 1];
    const b2 = b[i + 2];
    out += ALPHABET.charAt(b0 >> 2);
    out += ALPHABET.charAt(((b0 & 3) << 4) | ((b1 ?? 0) >> 4));
    if (b1 !== undefined) out += ALPHABET.charAt(((b1 & 15) << 2) | ((b2 ?? 0) >> 6));
    if (b2 !== undefined) out += ALPHABET.charAt(b2 & 63);
  }
  return out;
}

/** Strict: only the alphabet, no padding, no length of 4k+1, and the unused trailing bits must be zero. */
function b64urlDecode(t: string): number[] | null {
  if (t.length % 4 === 1) return null;
  const v: number[] = [];
  for (let i = 0; i < t.length; i++) {
    const x = REVERSE[t.charAt(i)];
    if (x === undefined) return null;
    v.push(x);
  }
  const out: number[] = [];
  for (let i = 0; i < v.length; i += 4) {
    const a = v[i]!;
    const b = v[i + 1]!;
    const c = v[i + 2];
    const d = v[i + 3];
    out.push((a << 2) | (b >> 4));
    if (c !== undefined) out.push(((b & 15) << 4) | (c >> 2));
    if (d !== undefined) out.push(((c! & 3) << 6) | d);
  }
  const rem = t.length % 4;
  if (rem === 2 && (v[v.length - 1]! & 15) !== 0) return null;
  if (rem === 3 && (v[v.length - 1]! & 3) !== 0) return null;
  return out;
}

/** The code of a share: only the schema keys, in schema order. */
export function encodeFamilyCode(share: FamilyShare): string {
  const clean = FamilyShareSchema.parse(share);
  return PREFIX + b64urlEncode(utf8Encode(JSON.stringify(clean)));
}

/** The "k" value of a fastself://porodica link, or null for any other scheme or host. */
function codeFromLink(s: string): string | null {
  const m = /^fastself:\/\/porodica\/?\?([^#]*)/i.exec(s);
  if (!m) return null;
  for (const part of m[1]!.split('&')) {
    const eq = part.indexOf('=');
    if (eq < 0 || part.slice(0, eq) !== 'k') continue;
    try {
      return decodeURIComponent(part.slice(eq + 1));
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Reads a bare code or a link `fastself://porodica?k=<code>`. Returns null for anything invalid;
 * never throws. Whitespace inside is removed (messengers wrap long codes). Extra keys are stripped.
 */
export function decodeFamilyCode(text: string): FamilyShare | null {
  try {
    if (typeof text !== 'string' || text.trim().length > MAX_INPUT) return null;
    let s = text.replace(/\s+/g, '');
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) {
      const k = codeFromLink(s);
      if (k === null) return null;
      s = k.replace(/\s+/g, '');
    }
    if (!s.startsWith(PREFIX)) return null;
    const bytes = b64urlDecode(s.slice(PREFIX.length));
    if (!bytes) return null;
    const json = utf8Decode(bytes);
    if (json === null) return null;
    const parsed = FamilyShareSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
