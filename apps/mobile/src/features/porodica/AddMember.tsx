import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Body, GlassCard, PrimaryButton, TextField, Title, haptics, useToast } from '@/components';
import { t } from '@/copy/sr';
import { FAMILY_MAX } from '@/db/repo/family';
import { useFamily } from '@/hooks';
import { codeFrom, nameInCode, sameName } from './model';

/** "Dodaj član": a pasted code or link. A link only fills the field; nothing is added without the tap on "Dodaj". */
export function AddMember({ initial }: { initial?: string }) {
  const { members, add } = useFamily();
  const toast = useToast();
  const [text, setText] = useState(initial ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (initial) setText(initial);
  }, [initial]);

  const onAdd = async () => {
    if (!text.trim()) {
      setError(t('porodica.add.empty'));
      return;
    }
    const name = nameInCode(text);
    if (name !== null && members.length >= FAMILY_MAX && !members.some((m) => sameName(m.name, name))) {
      setError(t('porodica.add.full'));
      return;
    }
    const replaces = name !== null && members.some((m) => sameName(m.name, name));
    setBusy(true);
    const member = await add(codeFrom(text));
    setBusy(false);
    if (!member) {
      haptics.warning();
      setError(t('porodica.add.error'));
      return;
    }
    haptics.success();
    setError(null);
    setText('');
    toast.show(t(replaces ? 'porodica.add.replaced' : 'porodica.add.done', { name: member.name }));
  };

  return (
    <GlassCard contentStyle={styles.card} testID="family-add">
      <Title>{t('porodica.add.title')}</Title>
      {initial && text === initial ? <Body testID="family-link-note">{t('porodica.add.linkNote')}</Body> : null}
      <TextField
        testID="input-family-code"
        label={t('porodica.add.label')}
        value={text}
        onChangeText={(value) => {
          setText(value);
          setError(null);
        }}
        error={error ?? undefined}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
      />
      <PrimaryButton
        testID="btn-family-add"
        label={t('porodica.add.button')}
        disabled={busy}
        onPress={() => void onAdd()}
      />
    </GlassCard>
  );
}

const styles = StyleSheet.create({ card: { padding: 16, gap: 12 } });
