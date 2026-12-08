import { toDayNum } from '@fastself/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import DanasScreen from '@/app/(tabs)/danas';
import KalendarScreen from '@/app/(tabs)/kalendar';
import { ToastProvider } from '@/components';
import { IspraviDanForm } from '@/features/kalendar/IspraviDanForm';
import { getSettings } from '@/store/settings';
import { at, fixtureSettings, withProviders, type FixturePatch } from '@/test/utils';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const DAY = toDayNum(2026, 12, 2);
const ALL: FixturePatch = { orthodox: true, ramadan: true, ifOn: true, strictness: 'voda' };

const wrap = (el: React.ReactElement, patch: FixturePatch) =>
  render(
    withProviders(<ToastProvider>{el}</ToastProvider>, {
      settings: fixtureSettings(patch),
      now: at('2026-12-02T16:30'),
    }),
  );
const sheet = (patch: FixturePatch = ALL) => wrap(<IspraviDanForm date="2026-12-02" from="kalendar" />, patch);

const stored = () => getSettings().dayOverrides;

afterEach(() => {
  jest.clearAllMocks();
});

describe('Ispravi dan', () => {
  it('shows a row per practice with what the rules give', async () => {
    await sheet();
    expect(screen.getByTestId('row-override-orthodox')).toBeTruthy();
    expect(screen.getByTestId('row-override-islamic')).toBeTruthy();
    expect(screen.getByTestId('row-override-if')).toBeTruthy();
    expect(screen.getByText('Po pravilima: Post na vodi')).toBeTruthy();
    expect(screen.getByText('Po pravilima: nema posta')).toBeTruthy();
    expect(screen.queryByTestId('btn-override-reset')).toBeNull();
  });

  it('saves an Orthodox level change and IF "ne postim" with the reason', async () => {
    await sheet();
    await fireEvent.press(screen.getByTestId('opt-override-level-riba'));
    await fireEvent.press(screen.getByTestId('opt-override-if-free'));
    await fireEvent.changeText(screen.getByTestId('input-override-reason'), 'put');
    await fireEvent.press(screen.getByTestId('btn-override-save'));
    expect(stored()[DAY]).toEqual({ orthodox: 'riba', ifOn: false, reason: 'put' });
    expect(router.back).toHaveBeenCalled();
  });

  it('saves a Ramadan day switched to "ne postim"', async () => {
    await wrap(<IspraviDanForm date="2027-02-10" from="kalendar" />, { ramadan: true });
    await fireEvent.press(screen.getByTestId('opt-override-islamic-free'));
    await fireEvent.press(screen.getByTestId('btn-override-save'));
    expect(stored()[toDayNum(2027, 2, 10)]).toEqual({ islamic: false, reason: '' });
  });

  it('reset removes the day', async () => {
    await sheet({ orthodox: true, dayOverrides: { [DAY]: { orthodox: 'riba', reason: '' } } });
    await fireEvent.press(screen.getByTestId('btn-override-reset'));
    expect(stored()[DAY]).toBeUndefined();
  });

  it('locks "postim" on bajram and says why', async () => {
    await wrap(<IspraviDanForm date="2027-03-09" from="kalendar" />, { ramadan: true });
    expect(screen.getByTestId('opt-override-islamic-fast').props.accessibilityState.disabled).toBe(true);
    expect(screen.getByText('Na bajram se ne posti, pa post ne može da se uključi.')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('opt-override-islamic-fast'));
    expect(screen.getByTestId('opt-override-islamic-free').props.accessibilityState.checked).toBe(true);
  });

  it('disables the rows on an exception day', async () => {
    await sheet({ orthodox: true, exceptions: { [DAY]: 'zdravlje' } });
    expect(screen.getByTestId('override-exception')).toBeTruthy();
    expect(screen.getByTestId('opt-override-orthodox-free').props.accessibilityState.disabled).toBe(true);
    expect(screen.getByTestId('btn-override-save').props.accessibilityState.disabled).toBe(true);
  });

  it('the report link carries the date and the type', async () => {
    await sheet();
    await fireEvent.press(screen.getByTestId('btn-override-report'));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/(sheets)/prijava-greske',
      params: { date: '2026-12-02', context: 'kalendar', type: 'pravilo' },
    });
  });
});

describe('Ispravi dan on the cards', () => {
  it.each([
    ['Danas', DanasScreen, 'btn-override-day', 'danas'],
    ['Kalendar', KalendarScreen, 'btn-override-selected', 'kalendar'],
  ])('%s opens the sheet for the date and marks nothing without a correction', async (_name, Screen, testID, from) => {
    await wrap(<Screen />, { orthodox: true });
    expect(screen.queryByText('Ručno ispravljeno')).toBeNull();
    expect(screen.queryByTestId(/^cal-override-/)).toBeNull();
    await fireEvent.press(screen.getByTestId(testID));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/(sheets)/ispravi-dan',
      params: { date: '2026-12-02', from },
    });
  });

  it('has no button without practices', async () => {
    await wrap(<KalendarScreen />, {});
    expect(screen.queryByTestId('btn-override-selected')).toBeNull();
  });

  it('marks a corrected day on the card and in the grid', async () => {
    await wrap(<KalendarScreen />, {
      orthodox: true,
      dayOverrides: { [DAY]: { orthodox: 'riba', reason: '' } },
    });
    expect(screen.getByText('Ručno ispravljeno')).toBeTruthy();
    expect(screen.getByTestId('cal-override-2026-12-02')).toBeTruthy();
    expect(screen.getByTestId('cal-2026-12-02').props.accessibilityLabel).toContain('ručno ispravljeno');
    expect(screen.getByTestId('cal-2026-12-03').props.accessibilityLabel).not.toContain('ručno ispravljeno');
  });
});
