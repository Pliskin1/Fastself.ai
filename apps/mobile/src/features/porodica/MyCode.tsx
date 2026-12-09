import { encodeFamilyCode, familyShareOf } from '@fastself/core';
import { useState } from 'react';
import { Share, StyleSheet } from 'react-native';
import { Body, Caption, GlassCard, PrimaryButton, Text, TextField, Title, haptics } from '@/components';
import { t } from '@/copy/sr';
import { useSettings } from '@/hooks';
import { SwitchRow } from '@/features/profil/Rows';
import { NAME_MAX, shareMessage, validName } from './model';

/** "Moj kod": what the code holds and never holds, one consent line, then the system share sheet. */
export function MyCode() {
  const settings = useSettings();
  const [name, setName] = useState('');
  const [understood, setUnderstood] = useState(false);
  const ready = validName(name) && understood;

  const onShare = () => {
    if (!ready) return;
    haptics.success();
    const code = encodeFamilyCode(familyShareOf(settings, name.trim()));
    Share.share({ message: shareMessage(code) }).catch(() => undefined);
  };

  return (
    <GlassCard contentStyle={styles.card} testID="family-mine">
      <Title>{t('porodica.mine.title')}</Title>
      <TextField
        testID="input-family-name"
        label={t('porodica.name.label')}
        value={name}
        onChangeText={setName}
        maxLength={NAME_MAX}
        autoCapitalize="words"
        returnKeyType="done"
      />
      <Caption>{t('porodica.name.hint')}</Caption>
      <Text variant="bodyStrong">{t('porodica.holds.title')}</Text>
      <Body tone="mist">{t('porodica.holds.body')}</Body>
      <Text variant="bodyStrong">{t('porodica.never.title')}</Text>
      <Body tone="mist">{t('porodica.never.body')}</Body>
      <Body testID="family-reader">{t('porodica.reader')}</Body>
      <Caption testID="family-snapshot">{t('porodica.snapshot')}</Caption>
      <SwitchRow
        testID="sw-family-consent"
        title={t('porodica.consent')}
        value={understood}
        onValueChange={(value) => {
          haptics.selection();
          setUnderstood(value);
        }}
        last
      />
      <PrimaryButton testID="btn-family-share" label={t('porodica.share')} disabled={!ready} onPress={onShare} />
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
});
