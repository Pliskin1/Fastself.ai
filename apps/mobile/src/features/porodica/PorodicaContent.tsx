import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Body, Title } from '@/components';
import { t } from '@/copy/sr';
import { useFamily, useToday } from '@/hooks';
import { ScreenHeader } from '@/features/profil/ScreenHeader';
import { AddMember } from './AddMember';
import { MemberDetail } from './MemberDetail';
import { MemberRow } from './MemberRow';
import { MyCode } from './MyCode';

/** The Porodica screen: my code, add a member, the members, and one member's detail in place of the list. */
export function PorodicaContent({ code }: { code?: string }) {
  const { members } = useFamily();
  const today = useToday();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = members.find((m) => m.id === openId);

  if (open) return <MemberDetail member={open} today={today} onBack={() => setOpenId(null)} />;
  return (
    <>
      <ScreenHeader title={t('porodica.title')} />
      <MyCode />
      <AddMember initial={code} />
      <Title style={styles.section}>{t('porodica.members.title')}</Title>
      {members.length === 0 ? (
        <Body tone="mist" testID="family-empty">
          {t('porodica.empty')}
        </Body>
      ) : (
        members.map((m) => <MemberRow key={m.id} member={m} today={today} onOpen={() => setOpenId(m.id)} />)
      )}
    </>
  );
}

const styles = StyleSheet.create({ section: { marginTop: 4 } });
