import { isoDate, longDate, parseIsoDate, type DayNum, type FoodLevel } from '@fastself/core';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Body,
  Caption,
  Display,
  GlassCard,
  KeyboardScreen,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  Text,
  TextField,
  Title,
  haptics,
  useToast,
} from '@/components';
import { t } from '@/copy/sr';
import { levelTitle } from '@/features/danas/model';
import { useDayPlan, useSettings, useToday, useUpdateSettings } from '@/hooks';
import { color, layout, radius } from '@/theme/tokens';
import {
  overridePatch,
  overrideRows,
  planOverridden,
  storedReason,
  withDayOverride,
  type OverrideChange,
  type OverrideRow,
} from './overrideContract';

const LEVELS: FoodLevel[] = ['voda', 'ulje', 'riba', 'bezmesa'];
const MAX_REASON = 80;

type OptionProps = { label: string; selected: boolean; disabled: boolean; testID: string; onPress: () => void };

function Option({ label, selected, disabled, testID, onPress }: OptionProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      testID={testID}
      onPress={() => {
        haptics.selection();
        onPress();
      }}
      style={[styles.option, selected && styles.optionOn, disabled && styles.disabled]}
    >
      <Text variant="bodyStrong" tone={selected ? 'ink' : 'paper'}>
        {label}
      </Text>
    </Pressable>
  );
}

/** What the person keeps that day, per practice. The level exists on the Orthodox row only. */
type Choice = { fast: boolean; level?: FoodLevel };

function toChange(rows: OverrideRow[], choices: Record<string, Choice>, reason: string): OverrideChange {
  const change: OverrideChange = { reason };
  for (const { practice } of rows) {
    const choice = choices[practice];
    if (!choice) continue;
    if (practice === 'orthodox') change.orthodox = choice.fast ? choice.level : 'mrsno';
    else if (practice === 'islamic') change.islamic = choice.fast;
    else change.ifOn = choice.fast;
  }
  return change;
}

export function IspraviDanForm({ date, from }: { date?: string; from?: string }) {
  const today = useToday();
  const n: DayNum = (date ? parseIsoDate(date) : null) ?? today;
  const plan = useDayPlan(n);
  const settings = useSettings();
  const update = useUpdateSettings();
  const toast = useToast();
  const rows = overrideRows(n, settings);
  const locked = plan.exception !== null;
  const corrected = planOverridden(plan, settings) || rows.some((r) => r.overridden);

  const [choices, setChoices] = useState<Record<string, Choice>>(() =>
    Object.fromEntries(rows.map((r) => [r.practice, { fast: r.fast, level: r.level }])),
  );
  const [reason, setReason] = useState(() => storedReason(settings, n));

  const set = (practice: string, choice: Choice) => setChoices((c) => ({ ...c, [practice]: choice }));

  const fastLevel = (row: OverrideRow): FoodLevel =>
    [choices[row.practice]?.level, row.computedLevel].find((l) => l && l !== 'mrsno') ?? settings.strictness;

  const name = (practice: OverrideRow['practice']): string => {
    if (practice === 'orthodox') return t('prakse.orthodox.title');
    if (practice === 'if') return t('day.if', { plan: t(`prakse.if.${settings.ifPlan}`) });
    const { ramadan, nafila } = settings.practices;
    if (ramadan && nafila) return t('kal.override.islamic');
    return t(ramadan ? 'prakse.ramadan.title' : 'prakse.nafila.title');
  };

  const computed = (row: OverrideRow): string => {
    const value = row.computedLevel
      ? levelTitle(row.computedLevel)
      : t(row.computedFast ? 'kal.override.computed.fast' : 'kal.override.computed.free');
    return t('kal.override.computed', { value });
  };

  const save = (change: OverrideChange | null) => {
    update(overridePatch(withDayOverride(settings, n, change)));
    haptics.success();
    toast.show(t(change ? 'kal.override.saved' : 'kal.override.restored'));
    router.back();
  };

  return (
    <KeyboardScreen testID="screen-ispravi-dan" sheet>
      <View style={styles.head}>
        <Display style={styles.title}>{t('kal.override.open')}</Display>
        <Body>{longDate(n)}</Body>
        <Caption>{t('kal.override.note')}</Caption>
      </View>
      {locked ? <Body testID="override-exception">{t('kal.override.exception')}</Body> : null}
      {rows.map((row) => {
        const choice = choices[row.practice] ?? { fast: row.fast, level: row.level };
        const id = `opt-override-${row.practice}`;
        return (
          <GlassCard key={row.practice} contentStyle={styles.card} testID={`row-override-${row.practice}`}>
            <Title>{name(row.practice)}</Title>
            <Caption>{computed(row)}</Caption>
            <View style={styles.options} accessibilityRole="radiogroup">
              <Option
                testID={`${id}-fast`}
                label={t('kal.override.fast')}
                selected={choice.fast}
                disabled={locked || !row.canFast}
                onPress={() =>
                  set(row.practice, {
                    fast: true,
                    level: row.practice === 'orthodox' ? fastLevel(row) : undefined,
                  })
                }
              />
              <Option
                testID={`${id}-free`}
                label={t('kal.override.free')}
                selected={!choice.fast}
                disabled={locked}
                onPress={() => set(row.practice, { ...choice, fast: false })}
              />
            </View>
            {row.practice === 'orthodox' && choice.fast ? (
              <View style={styles.options} accessibilityRole="radiogroup">
                {LEVELS.map((level) => (
                  <Option
                    key={level}
                    testID={`opt-override-level-${level}`}
                    label={levelTitle(level)}
                    selected={choice.level === level}
                    disabled={locked}
                    onPress={() => set(row.practice, { fast: true, level })}
                  />
                ))}
              </View>
            ) : null}
            {row.canFast ? null : (
              <Caption>{t(row.practice === 'islamic' ? 'kal.override.locked.islamic' : 'kal.override.locked')}</Caption>
            )}
          </GlassCard>
        );
      })}
      <TextField
        testID="input-override-reason"
        label={t('kal.override.reason')}
        value={reason}
        onChangeText={setReason}
        maxLength={MAX_REASON}
        editable={!locked}
      />
      <PrimaryButton
        testID="btn-override-save"
        label={t('kal.override.save')}
        disabled={locked}
        onPress={() => save(toChange(rows, choices, reason))}
      />
      {corrected ? (
        <SecondaryButton testID="btn-override-reset" label={t('kal.override.reset')} onPress={() => save(null)} />
      ) : null}
      <LinkButton
        testID="btn-override-report"
        label={t('kal.override.report')}
        onPress={() =>
          router.push({
            pathname: '/(sheets)/prijava-greske',
            params: { date: isoDate(n), context: from === 'danas' ? 'danas' : 'kalendar', type: 'pravilo' },
          } as Href)
        }
      />
    </KeyboardScreen>
  );
}

const styles = StyleSheet.create({
  head: { gap: 6 },
  title: { fontSize: 30, lineHeight: 44 },
  card: { padding: 16, gap: 10 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minHeight: layout.minHit,
    minWidth: layout.minHit,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: color.glassBorder,
    backgroundColor: color.glassFill,
  },
  optionOn: { backgroundColor: color.sun, borderColor: color.sun },
  disabled: { opacity: 0.45 },
});
