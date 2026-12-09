import {
  CITIES,
  DEFAULT_SETTINGS,
  decodeFamilyCode,
  formatHm,
  localFromEpoch,
  shortDate,
  type DayNum,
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

/**
 * What to read from the pasted text. The share message holds a sentence, the code and the link, and people copy all
 * of it, so the code is picked out of it; any other text is passed on as typed.
 */
export function codeFrom(text: string): string {
  return /FS1-[A-Za-z0-9_-]+/.exec(text)?.[0] ?? text;
}

/** The name a pasted code or link carries, or null when it is not valid. */
export function nameInCode(text: string): string | null {
  return decodeFamilyCode(codeFrom(text))?.name ?? null;
}

export const sameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

const NONE_SUB = 'Nijedno tvoje pravilo ne važi za ovaj dan';

/**
 * The title and the line of a member's day. The plan is written for the person himself ("Ne postiš", "Danas nema
 * posta", "tvoje pravilo"), so here a day without a fast is said about someone else and "Danas" only on today.
 */
export function memberLine(plan: DayPlan, n: DayNum, today: DayNum): { title: string; sub: string } {
  const isToday = n === today;
  if (plan.headline === 'exception' || plan.title.startsWith('Ne postiš')) {
    return { title: t(isToday ? 'porodica.member.offToday' : 'porodica.member.off'), sub: plan.sub };
  }
  if (plan.headline === 'none') {
    return {
      title: t(isToday ? 'porodica.member.noneToday' : 'porodica.member.none'),
      sub: plan.sub === NONE_SUB ? t('porodica.member.noneSub') : plan.sub,
    };
  }
  return { title: plan.title, sub: plan.sub };
}
