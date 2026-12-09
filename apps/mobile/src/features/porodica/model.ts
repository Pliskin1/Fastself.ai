import {
  CITIES,
  DEFAULT_SETTINGS,
  decodeFamilyCode,
  formatHm,
  localFromEpoch,
  shortDate,
  type DayPlan,
  type FamilyShare,
} from '@fastself/core';
import { t } from '@/copy/sr';
import type { FamilyMember } from '@/hooks';
import { practiceLabels } from '@/features/danas/TitleRow';

export const NAME_MAX = 24;

export const familyLink = (code: string): string => `fastself://porodica?k=${code}`;

export const shareMessage = (code: string): string =>
  t('porodica.share.message', { code, link: familyLink(code) });

export const validName = (name: string): boolean => name.trim().length >= 1 && name.trim().length <= NAME_MAX;

export const sinceLine = (member: FamilyMember): string =>
  t('porodica.since', { date: shortDate(localFromEpoch(member.addedAt).n) });

export const cityName = (share: FamilyShare): string => CITIES[share.city].name;

/** The practices of a share as names, through the same labels as Danas. */
export function sharePractices(share: FamilyShare): string[] {
  return practiceLabels({ ...DEFAULT_SETTINGS, practices: share.practices, ifPlan: share.ifPlan });
}

/** The window as a line, unless the plan's own subtitle already says it. */
export function windowLine(plan: DayPlan): string | null {
  if (!plan.window) return null;
  const from = formatHm(plan.window.start);
  if (plan.sub.includes(from)) return null;
  return t('porodica.detail.window', { from, to: formatHm(plan.window.end) });
}

/** The name a pasted code or link carries, or null when it is not valid. */
export function nameInCode(text: string): string | null {
  return decodeFamilyCode(text)?.name ?? null;
}

export const sameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();
