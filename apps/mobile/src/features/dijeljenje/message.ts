import { formatHm, longDate, type DayPlan, type Settings } from '@fastself/core';
import { t } from '@/copy/sr';
import { levelTitle } from '@/features/danas/model';
import { practiceLabels } from '@/features/danas/TitleRow';

// The message leaves the phone. Never read plan.title, plan.sub or plan.exception into it: on an exception day they
// carry the reason. An exception day reads the same as any day without a fast.
function dayParts(plan: DayPlan): string[] {
  if (plan.exception || plan.headline === 'none') return [t('dijeljenje.msg.noFast')];
  const ramadan = plan.ramadanDay > 0 ? t('dijeljenje.msg.ramadanDay', { n: plan.ramadanDay }) : null;
  const parts: string[] = [];
  if (plan.headline === 'ramadan') parts.push(ramadan!);
  else if (plan.headline === 'nafila') parts.push(t('day.nafila'));
  else if (plan.orthodox) parts.push(levelTitle(plan.level));
  if (plan.headline === 'orthodox' && ramadan) parts.push(ramadan);
  if (plan.window) {
    parts.push(t('dijeljenje.msg.window', { from: formatHm(plan.window.start), to: formatHm(plan.window.end) }));
  }
  return parts;
}

const capitalise = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function practicesLine(settings: Settings): string[] {
  const names = practiceLabels(settings);
  return names.length ? [t('dijeljenje.msg.practices', { names: names.join(', ') })] : [];
}

export function dayMessage(plan: DayPlan, settings: Settings): string {
  return [longDate(plan.n), ...practicesLine(settings), ...dayParts(plan).map(capitalise)].join('\n');
}

export function weekMessage(plans: DayPlan[], settings: Settings): string {
  return [...practicesLine(settings), ...plans.map((p) => `${longDate(p.n)}: ${dayParts(p).join(', ')}`)].join('\n');
}
