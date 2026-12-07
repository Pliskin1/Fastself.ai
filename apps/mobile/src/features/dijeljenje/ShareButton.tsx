import { isoDate, type DayNum } from '@fastself/core';
import { router, type Href } from 'expo-router';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { GlassCard, PressScale } from '@/components';
import { t } from '@/copy/sr';
import { color, layout } from '@/theme/tokens';

/** Opens the share sheet for one day. */
export function ShareButton({ n, testID }: { n: DayNum; testID: string }) {
  return (
    <PressScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={t('dijeljenje.open')}
      onPress={() => router.push({ pathname: '/(sheets)/podijeli', params: { date: isoDate(n) } } as Href)}
      style={styles.button}
    >
      <GlassCard radius={layout.minHit / 2} style={styles.button} contentStyle={styles.inner}>
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path
            d="M12 15V3M8 7l4-4 4 4M7 10H5v11h14V10h-2"
            stroke={color.paper}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </GlassCard>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  button: { width: layout.minHit, height: layout.minHit },
  inner: { width: layout.minHit - 2, height: layout.minHit - 2, alignItems: 'center', justifyContent: 'center' },
});
