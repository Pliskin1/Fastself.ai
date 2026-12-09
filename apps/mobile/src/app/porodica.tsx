import { useLocalSearchParams } from 'expo-router';
import { KeyboardScreen } from '@/components';
import { PorodicaContent } from '@/features/porodica/PorodicaContent';

export default function PorodicaScreen() {
  const { k } = useLocalSearchParams<{ k?: string }>();
  return (
    <KeyboardScreen testID="screen-porodica">
      <PorodicaContent code={typeof k === 'string' ? k : undefined} />
    </KeyboardScreen>
  );
}
