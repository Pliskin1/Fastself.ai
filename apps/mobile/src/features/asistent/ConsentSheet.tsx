import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Body, Caption, Display, PrimaryButton, ScreenScroll, LinkButton, haptics, useToast } from '@/components';
import { t } from '@/copy/sr';
import { setConsents } from '@/sync/consents';

const BULLETS = ['ai.consent.b1', 'ai.consent.b2', 'ai.consent.b3'];

export function ConsentSheet() {
  const toast = useToast();
  const allow = async () => {
    // The local flag is written first inside setConsents; a server failure leaves it on, so the sheet closes anyway.
    await setConsents({ ai: true });
    haptics.success();
    toast.show(t('profil.ai.on'));
    router.back();
  };
  return (
    <ScreenScroll testID="screen-ai-pristanak" sheet>
      <Display style={styles.title}>{t('ai.consent.title')}</Display>
      <Body tone="mist">{t('ai.consent.body')}</Body>
      <View style={styles.list}>
        {BULLETS.map((key) => (
          <Body key={key}>{`•  ${t(key)}`}</Body>
        ))}
      </View>
      <Caption>{t('ai.consent.never', { provider: t('ai.consent.provider') })}</Caption>
      <PrimaryButton testID="btn-ai-allow" label={t('ai.consent.allow')} onPress={() => void allow()} />
      <LinkButton testID="btn-ai-deny" label={t('common.notNow')} onPress={() => router.back()} />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({ title: { fontSize: 30, lineHeight: 44 }, list: { gap: 6 } });
