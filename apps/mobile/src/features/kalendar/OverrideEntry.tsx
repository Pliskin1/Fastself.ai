import { isoDate, type DayPlan, type Settings } from '@fastself/core';
import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SecondaryButton, Text } from '@/components';
import { t } from '@/copy/sr';
import { color } from '@/theme/tokens';
import { overrideRows, planOverridden } from './overrideContract';

type Props = { plan: DayPlan; settings: Settings; from: 'danas' | 'kalendar'; testID: string };

/** "Ručno ispravljeno" and "Ispravi dan", for a user who has at least one practice to correct. */
export function OverrideEntry({ plan, settings, from, testID }: Props) {
  if (overrideRows(plan.n, settings).length === 0) return null;
  return (
    <View style={styles.wrap}>
      {planOverridden(plan, settings) ? (
        <Text variant="bodyStrong" style={styles.mark} testID={`${testID}-mark`}>
          {t('kal.override.mark')}
        </Text>
      ) : null}
      <SecondaryButton
        testID={testID}
        label={t('kal.override.open')}
        onPress={() =>
          router.push({ pathname: '/(sheets)/ispravi-dan', params: { date: isoDate(plan.n), from } } as Href)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  mark: { color: color.sunLink },
});
