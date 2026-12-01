import { Redirect, type Href } from 'expo-router';
import { startRoute } from '@/features/onboarding';
import { useSettings } from '@/hooks';

export default function Index() {
  const { onboarded, safetyAcceptedAt } = useSettings();
  return <Redirect href={startRoute(onboarded, safetyAcceptedAt) as Href} />;
}
