import { FamilyShareSchema } from '@fastself/core';
import type { FamilyShare } from '@fastself/core';
import type { Db } from '../types';
import { kvDelete, kvGet, kvSet } from './kv';

// kv 'family': JSON array of FamilyMember. Other people's data from the codes they sent (US-FS-09): local only, never
// synced, never queued in the outbox, never sent anywhere and left out of the export. The wipe drops it with the kv table.

/** A family member added from his code. `name` is the name in his code. */
export interface FamilyMember {
  id: string;
  name: string;
  share: FamilyShare;
  /** Epoch ms of the last add, also when a newer code replaced the share. */
  addedAt: number;
}

export const FAMILY_MAX = 12;

function parseMember(value: unknown): FamilyMember | null {
  if (typeof value !== 'object' || value === null) return null;
  const { id, addedAt, share } = value as Record<string, unknown>;
  if (typeof id !== 'string' || id === '' || typeof addedAt !== 'number' || !Number.isFinite(addedAt)) return null;
  const parsed = FamilyShareSchema.safeParse(share);
  if (!parsed.success) return null;
  return { id, name: parsed.data.name, share: parsed.data, addedAt };
}

/** The stored members, in the order they were added. A broken entry is left out instead of failing the list. */
export function loadFamily(db: Db): FamilyMember[] {
  const text = kvGet(db, 'family');
  if (text === null) return [];
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(raw)) return [];
  const members: FamilyMember[] = [];
  for (const value of raw) {
    const member = parseMember(value);
    if (member && !members.some((m) => m.id === member.id)) members.push(member);
  }
  return members.slice(0, FAMILY_MAX);
}

export function saveFamily(db: Db, members: readonly FamilyMember[]): void {
  if (members.length === 0) kvDelete(db, 'family');
  else kvSet(db, 'family', JSON.stringify(members));
}
