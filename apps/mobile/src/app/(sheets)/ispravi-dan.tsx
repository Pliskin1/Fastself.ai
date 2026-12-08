import { useLocalSearchParams } from 'expo-router';
import { IspraviDanForm } from '@/features/kalendar/IspraviDanForm';

export default function IspraviDanScreen() {
  const { date, from } = useLocalSearchParams<{ date?: string; from?: string }>();
  return <IspraviDanForm date={date} from={from} />;
}
