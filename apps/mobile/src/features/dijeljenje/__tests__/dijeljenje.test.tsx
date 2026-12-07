import { toDayNum } from '@fastself/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Share } from 'react-native';
import DanasScreen from '@/app/(tabs)/danas';
import KalendarScreen from '@/app/(tabs)/kalendar';
import PodijeliSheet from '@/app/(sheets)/podijeli';
import copy from '@/copy/sr/dijeljenje';
import { at, fixtureSettings, withProviders, type FixturePatch } from '@/test/utils';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));

const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });

beforeEach(() => jest.clearAllMocks());

async function openSheet(date: string, patch: FixturePatch) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ date });
  await render(withProviders(<PodijeliSheet />, { settings: fixtureSettings(patch), now: at(`${date}T16:30`) }));
}

async function expectShared(message: string) {
  expect(screen.getByTestId('share-preview').props.children).toBe(message);
  await fireEvent.press(screen.getByTestId('btn-share'));
  expect(share).toHaveBeenLastCalledWith({ message });
}

describe('Dijeljenje', () => {
  it('voda day', async () => {
    await openSheet('2026-12-02', { orthodox: true, strictness: 'voda' });
    await expectShared('Srijeda, 2. decembar\nPraksa: Pravoslavni post\nPost na vodi');
  });

  it('Ramadan day with its eating window', async () => {
    await openSheet('2027-02-08', { ramadan: true });
    const message = screen.getByTestId('share-preview').props.children as string;
    expect(message).toMatch(/^Ponedjeljak, 8\. februar\nPraksa: Ramazan\n1\. ramazan\nJelo od \d\d:\d\d do \d\d:\d\d$/);
    expect(message).not.toContain('Mrsno');
    await expectShared(message);
  });

  it('week with exceptions never carries a reason', async () => {
    await openSheet('2026-12-02', {
      orthodox: true,
      ifOn: true,
      ifPlan: 16,
      strictness: 'ulje',
      exceptions: {
        [toDayNum(2026, 12, 2)]: 'zdravlje',
        [toDayNum(2026, 12, 3)]: 'putovanje',
        [toDayNum(2026, 12, 5)]: 'drugo',
      },
    });
    await fireEvent.press(screen.getByTestId('seg-share-week'));
    const message = screen.getByTestId('share-preview').props.children as string;
    const lines = message.split('\n');
    expect(lines).toHaveLength(8);
    expect(lines[0]).toBe('Praksa: Pravoslavni post, Isprekidani post 16:8');
    expect(lines[1]).toBe('Srijeda, 2. decembar: Nema posta');
    expect(lines[2]).toBe('Četvrtak, 3. decembar: Nema posta');
    expect(lines[3]).toBe('Petak, 4. decembar: Riba dozvoljena, jelo od 12:00 do 20:00');
    expect(message).not.toMatch(/zdravlj|putovanj|drugo|izuzet|naknad|ne postiš/i);
    await expectShared(message);
  });

  it('a Ramadan exception day shares neither the reason nor the make-up note', async () => {
    await openSheet('2027-02-08', { ramadan: true, exceptions: { [toDayNum(2027, 2, 8)]: 'zdravlje' } });
    await expectShared('Ponedjeljak, 8. februar\nPraksa: Ramazan\nNema posta');
  });

  it('IF only shares the window without a food level', async () => {
    await openSheet('2026-12-02', { ifOn: true, ifPlan: 16 });
    await expectShared('Srijeda, 2. decembar\nPraksa: Isprekidani post 16:8\nJelo od 12:00 do 20:00');
  });

  it('copy has no placeholder', () => {
    for (const text of Object.values(copy)) expect(text).not.toMatch(/\[|\]|TODO|lorem|POPUNI|TBD|uskoro/i);
  });

  it('opens from Danas for today and from Kalendar for the selected day', async () => {
    const options = { settings: fixtureSettings({ orthodox: true }), now: at('2026-12-02T16:30') };
    await render(withProviders(<DanasScreen />, options));
    await fireEvent.press(screen.getByTestId('btn-share-today'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/(sheets)/podijeli', params: { date: '2026-12-02' } });
    await screen.unmount();

    await render(withProviders(<KalendarScreen />, options));
    await fireEvent.press(screen.getByTestId('cal-2026-12-04'));
    await fireEvent.press(screen.getByTestId('btn-share-selected'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/(sheets)/podijeli', params: { date: '2026-12-04' } });
  });
});
