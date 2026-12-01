import { CATEGORY_LABEL, forbiddenFor, type Category, type DayPlan, type Settings } from '@fastself/core';
import { StyleSheet, View } from 'react-native';
import { t } from '@/copy/sr';
import { Chip } from './Chip';
import { Body, Caption } from './Text';

const YES: Category[] = [
  'povrce',
  'voce',
  'mahunarke',
  'zitarice',
  'orasasto',
  'ulje',
  'riba',
  'rakovi',
  'mekusci',
  'mlijecno',
  'jaja',
  'meso',
  'med',
  'vino',
];

type Props = { plan: DayPlan; settings: Settings; freeText: string };

/** What is and is not allowed on a day. Returns a fragment, so the parent card sets the gap. */
export function PlateLists({ plan, settings, freeText }: Props) {
  const forbidden = forbiddenFor(plan, settings);
  const noKeys = Object.keys(forbidden) as Category[];
  const yes = YES.filter((c) => !forbidden[c]);
  if (noKeys.length === 0) return <Body tone="mist">{freeText}</Body>;
  return (
    <>
      <Caption>{t('danas.plate.yes')}</Caption>
      <View style={styles.chips} testID="plate-yes">
        {yes.map((c) => (
          <Chip key={c} variant="yes" label={CATEGORY_LABEL[c]} />
        ))}
      </View>
      <Caption>{t('danas.plate.no')}</Caption>
      <View style={styles.chips} testID="plate-no">
        {noKeys.map((c) => {
          const name = CATEGORY_LABEL[c];
          const allergy = forbidden[c]?.src === 'alergija';
          return <Chip key={c} variant="no" label={allergy ? `${name} (${t('danas.plate.allergy')})` : name} />;
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
