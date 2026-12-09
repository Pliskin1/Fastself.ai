import { decodeFamilyCode } from '@fastself/core';
import { createStore, type StoreApi } from 'zustand';
import { getDb } from '@/db';
import { newId } from '@/db/ids';
import { FAMILY_MAX, loadFamily, saveFamily } from '@/db/repo/family';
import type { FamilyMember } from '@/db/repo/family';
import { nowMs } from '@/lib/clock';

interface FamilyState {
  members: FamilyMember[];
}

let store: StoreApi<FamilyState> | undefined;

/** The family store. The first use reads the members from SQLite synchronously, so there is no loading state. */
export function familyStore(): StoreApi<FamilyState> {
  store ??= createStore<FamilyState>(() => ({ members: loadFamily(getDb()) }));
  return store;
}

function publish(members: FamilyMember[]): void {
  saveFamily(getDb(), members);
  familyStore().setState({ members });
}

const sameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/**
 * Adds the person in a family code (bare or as a `fastself://porodica` link). Null when the code is invalid, or when
 * the list already holds FAMILY_MAX people and the name is new. A code with a name already in the list (case ignored)
 * replaces that member's share and keeps his id and place.
 */
export function addFamilyMember(code: string): FamilyMember | null {
  const share = decodeFamilyCode(code);
  if (!share) return null;
  const members = familyStore().getState().members;
  const index = members.findIndex((m) => sameName(m.name, share.name));
  if (index === -1 && members.length >= FAMILY_MAX) return null;
  const member: FamilyMember = {
    id: index === -1 ? newId() : members[index]!.id,
    name: share.name,
    share,
    addedAt: nowMs(),
  };
  publish(index === -1 ? [...members, member] : members.map((m, i) => (i === index ? member : m)));
  return member;
}

/** Removes the member, if he is in the list. */
export function removeFamilyMember(id: string): void {
  const members = familyStore().getState().members;
  if (members.some((m) => m.id === id)) publish(members.filter((m) => m.id !== id));
}

/** Re-reads the members from SQLite, after a wipe. */
export function rehydrateFamily(): void {
  const members = loadFamily(getDb());
  if (store) store.setState({ members });
  else store = createStore<FamilyState>(() => ({ members }));
}
