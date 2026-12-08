import { fromDayNum } from '../calendar/daynum';
import { formatHm } from '../calendar/format';
import { hijriDate } from '../calendar/hijriDate';
import { prayerTimes } from '../prayer/times';
import { LEVEL_TITLE } from '../rules/levels';
import { islamicFastAllowed, nafilaSuggestion, ramadanMonth } from '../rules/islamic';
import { orthodoxRule } from '../rules/orthodox';
import type { DayNum, DayPlan, Headline, IfPlan, Settings } from '../types';
import { eatingWindow } from './window';

const IF_LABEL: Record<IfPlan, string> = { 12: '12:12', 14: '14:10', 16: '16:8' };

/** The full plan of one day (DOMAIN section 7): rule, Ramadan, nafila, prayer times, eating window, title. */
export function dayPlan(n: DayNum, s: Settings): DayPlan {
  const P = s.practices;
  const date = fromDayNum(n);
  const orth = P.orthodox ? orthodoxRule(n, s) : null;
  const ruleLevel = orth?.level ?? 'mrsno';
  const hijri = hijriDate(n, s.ramadanShift);
  const ramadan = P.ramadan ? ramadanMonth(n, s) : null;
  const cRam = ramadan ? ramadan.day : 0;
  const naf = P.nafila && !cRam ? nafilaSuggestion(n, hijri) : null;
  const cNafFast = !!naf && !!s.nafilaDays[n];
  const times = P.ramadan || P.nafila ? prayerTimes(n, s.city, s.prayerMethod, s.offsets) : null;
  const cIfH: 0 | IfPlan = P.ifOn && !s.minor ? s.ifPlan : 0;
  const ram = cRam;
  const exception = s.exceptions[n] ?? null;

  if (exception) {
    return {
      n,
      date,
      level: 'mrsno',
      ruleLevel,
      orthodox: orth,
      orthFast: false,
      hijri,
      ramadanDay: ram,
      ramadan,
      nafila: null,
      nafilaFast: false,
      times,
      window: null,
      ifHours: 0,
      overridden: false,
      headline: 'exception',
      title: 'Danas ne postiš',
      sub: ram ? `${ram}. ramazan, dan za naknadu` : `Izuzetak: ${exception}`,
      exception,
      kaza: ram > 0,
    };
  }

  // The person's own correction of this day (D-35): only for practices that are on.
  const o = s.dayOverrides[n];
  const level = P.orthodox && o?.orthodox ? o.orthodox : ruleLevel;
  const orthFast = P.orthodox ? level !== 'mrsno' : false;
  const ramD = P.ramadan && cRam > 0 && o?.islamic === false ? 0 : cRam;
  let nafFast = cNafFast;
  if ((P.ramadan || P.nafila) && cRam === 0 && o?.islamic !== undefined) {
    if (o.islamic && islamicFastAllowed(hijri)) nafFast = true;
    else if (!o.islamic && cNafFast) nafFast = false;
  }
  const ifH: 0 | IfPlan = cIfH && o?.ifOn === false ? 0 : cIfH;
  const cOrthFast = !!orth && ruleLevel !== 'mrsno';
  const offOrth = cOrthFast && !orthFast;
  const offRam = cRam > 0 && ramD === 0;
  const offNaf = cNafFast && !nafFast;
  const overridden = level !== ruleLevel || ramD !== cRam || nafFast !== cNafFast || ifH !== cIfH;

  const window = eatingWindow({ ramadan: ramD > 0, nafilaFast: nafFast, times, ifHours: ifH });
  let headline: Headline;
  let title: string;
  let sub: string;
  const first = orth?.reasons[0];
  const orthSub = orth
    ? orth.period
      ? `${orth.period.name}, ${orth.period.index}. dan od ${orth.period.length}`
      : (first?.label ?? 'Običan dan')
    : '';
  const kazaSub = `, ${cRam}. ramazan za naknadu`;
  if (orthFast && orth) {
    headline = 'orthodox';
    title = LEVEL_TITLE[level];
    sub = orthSub;
    if (ramD) sub += `, i ${ramD}. ramazan`;
    if (offRam) sub += kazaSub;
  } else if (ramD) {
    headline = 'ramadan';
    title = `${ramD}. ramazan`;
    sub = `Post od zore do akšama, ${hijri.y}. po Hidžri`;
  } else if (nafFast) {
    headline = 'nafila';
    title = 'Dobrovoljni post';
    sub = naf ?? 'Post od zore do akšama';
  } else if (!offOrth && first && first.label !== 'Običan dan') {
    headline = 'free';
    title = 'Mrsno';
    sub = `${first.label}, ${first.sub}`;
  } else if (ifH && window) {
    headline = 'if';
    title = `IF ${IF_LABEL[ifH]}`;
    sub = `Prozor za jelo ${formatHm(window.start)}–${formatHm(window.end)}`;
    if (offRam) sub += kazaSub;
  } else {
    headline = 'none';
    title = 'Danas nema posta';
    if (offRam) {
      title = 'Danas ne postiš';
      sub = `${cRam}. ramazan, dan za naknadu`;
    } else if (offOrth) {
      title = 'Danas ne postiš';
      sub = orthSub;
    } else if (offNaf) {
      title = 'Danas ne postiš';
      sub = naf!;
    } else {
      sub = naf
        ? `Dobrovoljni post je moguć: ${naf.charAt(0).toLowerCase()}${naf.slice(1)}`
        : 'Nijedno tvoje pravilo ne važi za ovaj dan';
    }
  }

  return {
    n,
    date,
    level,
    ruleLevel,
    orthodox: orth,
    orthFast,
    hijri,
    ramadanDay: ramD,
    ramadan,
    nafila: offNaf ? null : naf,
    nafilaFast: nafFast,
    times,
    window,
    ifHours: ifH,
    headline,
    title,
    sub,
    exception: null,
    kaza: offRam,
    overridden,
  };
}
