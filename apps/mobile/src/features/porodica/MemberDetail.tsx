import { familyDayPlan, longDate, type DayNum } from '@fastself/core';
import { Alert, StyleSheet, View } from 'react-native';
import {
  Body,
  Caption,
  GlassCard,
  IconButton,
  Display,
  Pill,
  SecondaryButton,
  Text,
  Title,
  haptics,
  useToast,
} from '@/components';
import { t } from '@/copy/sr';
import { useFamily, type FamilyMember } from '@/hooks';
import { cityName, memberLine, sharePractices, sinceLine, windowLine } from './model';

type Props = { member: FamilyMember; today: DayNum; onBack: () => void };

function DayLine({ n, today, member, testID }: { n: DayNum; today: DayNum; member: FamilyMember; testID?: string }) {
  const plan = familyDayPlan(n, member.share);
  const { title, sub } = memberLine(plan, n, today);
  const win = windowLine(plan);
  return (
    <View style={styles.day} testID={testID}>
      <Caption>{longDate(n)}</Caption>
      <Pill level={plan.level} solid label={title} />
      <Body tone="mist">{sub}</Body>
      {win ? <Body tone="mist">{win}</Body> : null}
    </View>
  );
}

/** Today and the next seven days by the member's shared practices only. */
export function MemberDetail({ member, today, onBack }: Props) {
  const { remove } = useFamily();
  const toast = useToast();
  const next = Array.from({ length: 7 }, (_, i) => (today + 1 + i) as DayNum);
  const practices = sharePractices(member.share);

  const onRemove = () => {
    haptics.warning();
    Alert.alert(t('porodica.remove.title', { name: member.name }), t('porodica.remove.body'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('porodica.remove.confirm'),
        style: 'destructive',
        onPress: () => {
          remove(member.id);
          toast.show(t('porodica.removed'));
          onBack();
        },
      },
    ]);
  };

  return (
    <>
      <View style={styles.head}>
        <IconButton testID="btn-family-back" icon="back" accessibilityLabel={t('common.back')} onPress={onBack} />
        <Display>{member.name}</Display>
        <Caption>{`${cityName(member.share)}, ${sinceLine(member)}`}</Caption>
        {practices.length ? <Caption>{t('porodica.detail.practices', { names: practices.join(', ') })}</Caption> : null}
      </View>
      <GlassCard contentStyle={styles.card} testID="family-detail-today">
        <Title>{t('porodica.detail.today')}</Title>
        <DayLine n={today} today={today} member={member} />
      </GlassCard>
      <GlassCard contentStyle={styles.card} testID="family-detail-week">
        <Title>{t('porodica.detail.week')}</Title>
        {next.map((n) => (
          <DayLine key={n} n={n} today={today} member={member} />
        ))}
      </GlassCard>
      <Text variant="caption" tone="mist" testID="family-follows">
        {t('porodica.detail.follows')}
      </Text>
      <SecondaryButton testID="btn-family-remove" label={t('porodica.remove')} onPress={onRemove} />
    </>
  );
}

const styles = StyleSheet.create({
  head: { gap: 8 },
  card: { padding: 16, gap: 14 },
  day: { gap: 4, alignItems: 'flex-start' },
});
