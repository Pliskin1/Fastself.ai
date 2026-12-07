import { parseIsoDate } from '@fastself/core';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Share, StyleSheet } from 'react-native';
import { Body, Caption, Display, GlassCard, PrimaryButton, ScreenScroll, Segmented, useToast } from '@/components';
import { t } from '@/copy/sr';
import { useDayPlan, useRange, useSettings, useToday } from '@/hooks';
import { dayMessage, weekMessage } from './message';

type Scope = 'day' | 'week';

export function ShareSheet() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const today = useToday();
  const n = (date ? parseIsoDate(date) : null) ?? today;
  const settings = useSettings();
  const plan = useDayPlan(n);
  const { plans } = useRange(n, 7);
  const toast = useToast();
  const [scope, setScope] = useState<Scope>('day');
  const message = scope === 'day' ? dayMessage(plan, settings) : weekMessage(plans, settings);

  const send = () => {
    Share.share({ message }).catch(() => toast.show(t('dijeljenje.failed')));
  };

  return (
    <ScreenScroll testID="screen-podijeli" sheet>
      <Display style={styles.title}>{t('dijeljenje.title')}</Display>
      <Segmented<Scope>
        testID="seg-share"
        items={[
          { key: 'day', label: t('dijeljenje.day') },
          { key: 'week', label: t('dijeljenje.week') },
        ]}
        value={scope}
        onChange={setScope}
      />
      {scope === 'week' ? <Caption>{t('dijeljenje.weekNote')}</Caption> : null}
      <GlassCard contentStyle={styles.preview}>
        <Body testID="share-preview">{message}</Body>
      </GlassCard>
      <Caption>{t('dijeljenje.privacy')}</Caption>
      <PrimaryButton testID="btn-share" label={t('dijeljenje.send')} onPress={send} />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, lineHeight: 44 },
  preview: { padding: 16 },
});
