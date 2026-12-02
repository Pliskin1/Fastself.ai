import { Image, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components';
import { t } from '@/copy/sr';
import { color, layout } from '@/theme/tokens';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const GOOGLE_G = require('../../../assets/images/google-g.png') as number;

type Props = { disabled?: boolean; onPress: () => void };

/** Google's neutral sign-in button: light surface, the official G, a label. Sized as a pair with the Apple button. */
export function GoogleButton({ disabled = false, onPress }: Props) {
  const label = t('nalog.google');
  return (
    <Pressable
      testID="btn-google"
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dim]}
    >
      <Image source={GOOGLE_G} style={styles.logo} resizeMode="contain" accessible={false} />
      <Text variant="body" style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: 28,
    backgroundColor: color.paper,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  dim: { opacity: 0.6 },
  logo: { width: 20, height: 20 },
  label: { color: color.ink, fontWeight: '600', flexShrink: 1, minHeight: layout.minHit - 16 },
});
