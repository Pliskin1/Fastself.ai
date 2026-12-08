import { toDayNum } from '@fastself/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import DanasScreen from '@/app/(tabs)/danas';
import KalendarScreen from '@/app/(tabs)/kalendar';
import { ToastProvider } from '@/components';
import { IspraviDanForm } from '@/features/kalendar/IspraviDanForm';
import * as contract from '@/features/kalendar/overrideContract';
import type { OverrideRow } from '@/features/kalendar/overrideContract';
import { getSettings } from '@/store/settings';
import { at, fixtureSettings, withProviders, type FixturePatch } from '@/test/utils';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() } }));

const DAY = toDayNum(2026, 12, 2);
const row = (practice: OverrideRow['practice'], patch: Partial<OverrideRow> = {}): OverrideRow => ({
  practice,
  computedFast: true,
  fast: true,
  canFast: true,
  overridden: false,
  ...patch,
});
const ORTHODOX = row('orthodox', { computedLevel: 'ulje', level: 'ulje' });

const ALL: FixturePatch = { orthodox: true, ramadan: true, ifOn: true, strictness: 'voda' };

const wrap = (el: React.ReactElement, patch: FixturePatch) =>
  render(
    withProviders(<ToastProvider>{el}</ToastProvider>, {
      settings: fixtureSettings(patch),
      now: at('2026-12-02T16:30'),
    }),
  );
const sheet = (patch: FixturePatch = ALL) => wrap(<IspraviDanForm date="2026-12-02" from="kalendar" />, patch);

const stored = () => (getSettings() as unknown as { dayOverrides?: unknown }).dayOverrides;

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe('Ispravi dan', () => {
  it('shows a row per practice from the contract with what the rules give', async () => {
    jest
      .spyOn(contract, 'overrideRows')
      .mockReturnValue([ORTHODOX, row('islamic', { computedFast: false, fast: false }), row('if')]);
    await sheet();
    expect(screen.getByTestId('row-override-orthodox')).toBeTruthy();
    expect(screen.getByTestId('row-override-islamic')).toBeTruthy();
    expect(screen.getByTestId('row-override-if')).toBeTruthy();
    expect(screen.getByText('Po pravilima: Post na ulju')).toBeTruthy();
    expect(screen.getByText('Po pravilima: nema posta')).toBeTruthy();
    expect(screen.queryByTestId('btn-override-reset')).toBeNull();
  });

  it('sends an Orthodox level change and an Islamic "ne postim" through withDayOverride', async () => {
    jest.spyOn(contract, 'overrideRows').mockReturnValue([ORTHODOX, row('islamic')]);
    const result = { [DAY]: { orthodox: 'riba' as const, islamic: false, reason: 'put' } };
    const patch = jest.spyOn(contract, 'withDayOverride').mockReturnValue(result);
    await sheet();
    await fireEvent.press(screen.getByTestId('opt-override-level-riba'));
    await fireEvent.press(screen.getByTestId('opt-override-islamic-free'));
    await fireEvent.changeText(screen.getByTestId('input-override-reason'), 'put');
    await fireEvent.press(screen.getByTestId('btn-override-save'));
    expect(patch).toHaveBeenCalledWith(expect.anything(), DAY, { orthodox: 'riba', islamic: false, reason: 'put' });
    expect(stored()).toEqual(result);
    expect(router.back).toHaveBeenCalled();
  });

  it('"ne postim" is mrsno, and "postim" on a free day starts from the strictness', async () => {
    jest
      .spyOn(contract, 'overrideRows')
      .mockReturnValue([row('orthodox', { computedFast: false, fast: false, computedLevel: 'mrsno', level: 'mrsno' })]);
    const patch = jest.spyOn(contract, 'withDayOverride').mockReturnValue({});
    await sheet();
    expect(screen.queryByTestId('opt-override-level-voda')).toBeNull();
    await fireEvent.press(screen.getByTestId('btn-override-save'));
    expect(patch).toHaveBeenLastCalledWith(expect.anything(), DAY, { orthodox: 'mrsno', reason: '' });
    await fireEvent.press(screen.getByTestId('opt-override-orthodox-fast'));
    await fireEvent.press(screen.getByTestId('btn-override-save'));
    expect(patch).toHaveBeenLastCalledWith(expect.anything(), DAY, { orthodox: 'voda', reason: '' });
  });

  it('reset passes null', async () => {
    jest.spyOn(contract, 'overrideRows').mockReturnValue([row('islamic', { overridden: true, fast: false })]);
    const patch = jest.spyOn(contract, 'withDayOverride');
    await sheet();
    await fireEvent.press(screen.getByTestId('btn-override-reset'));
    expect(patch).toHaveBeenCalledWith(expect.anything(), DAY, null);
  });

  it('locks "postim" when the row cannot fast and says why', async () => {
    jest
      .spyOn(contract, 'overrideRows')
      .mockReturnValue([row('islamic', { computedFast: false, fast: false, canFast: false })]);
    await sheet();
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
      ...contract.overridePatch({ [DAY]: { orthodox: 'riba', reason: '' } }),
    });
    expect(screen.getByText('Ručno ispravljeno')).toBeTruthy();
    expect(screen.getByTestId('cal-override-2026-12-02')).toBeTruthy();
    expect(screen.getByTestId('cal-2026-12-02').props.accessibilityLabel).toContain('ručno ispravljeno');
    expect(screen.getByTestId('cal-2026-12-03').props.accessibilityLabel).not.toContain('ručno ispravljeno');
  });
});
