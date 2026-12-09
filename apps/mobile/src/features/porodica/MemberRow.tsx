import { familyDayPlan, type DayNum } from '@fastself/core';
import { StyleSheet, View } from 'react-native';
import { Caption, GlassCard, Icon, Pill, PressScale, Text } from '@/components';
import { t } from '@/copy/sr';
import type { FamilyMember } from '@/hooks';
import { cityName, memberLine, sinceLine } from './model';

type Props = { member: FamilyMember; today: DayNum; onOpen: () => void };

/** One member: name, today's line from familyDayPlan, the city and when the code was added. */
export function MemberRow({ member, today, onOpen }: Props) {
  const plan = familyDayPlan(today, member.share);
  const { title, sub } = memberLine(plan, today, today);
  const line = `${title}. ${sub}`;
  return (
    <PressScale
      testID={`family-member-${member.id}`}
      accessibilityRole="button"
      accessibilityLabel={t('porodica.member.a11y', { name: member.name, line })}
      onPress={onOpen}
    >
      <GlassCard contentStyle={styles.card}>
        <View style={styles.text}>
          <Text variant="bodyStrong">{member.name}</Text>
          <View style={styles.line}>
            <Pill level={plan.level} solid label={title} />
          </View>
          <Caption>{sub}</Caption>
          <Caption>{`${cityName(member.share)}, ${sinceLine(member)}`}</Caption>
        </View>
        <Icon name="next" size={16} />
      </GlassCard>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  text: { flex: 1, gap: 4 },
  line: { flexDirection: 'row' },
});
