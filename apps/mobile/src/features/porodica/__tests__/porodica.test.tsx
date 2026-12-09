import { encodeFamilyCode, familyShareOf } from '@fastself/core';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert, Share } from 'react-native';
import { ToastProvider } from '@/components';
import PorodicaScreen from '@/app/porodica';
import ProfilScreen from '@/app/(tabs)/profil';
import { installTestDb, at, fixtureSettings, withProviders } from '@/test/utils';
import { rehydrateFamily } from '@/store';

const mockParams: { k?: string } = {};
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  router: {
    push: (...a: unknown[]) => mockPush(...a),
    back: jest.fn(),
    replace: jest.fn(),
    canGoBack: jest.fn(() => true),
  },
  useLocalSearchParams: () => mockParams,
  useFocusEffect: () => undefined,
}));
jest.mock('@/features/profil/useConsent', () => ({ useConsent: () => [false, () => undefined] }));

const NOW = at('2026-12-02T16:30');
const mine = fixtureSettings({ orthodox: true, strictness: 'ulje' });
const sonCode = encodeFamilyCode(familyShareOf(mine, 'Marko'));

const open = (settings = mine) =>
  render(
    withProviders(
      <ToastProvider>
        <PorodicaScreen />
      </ToastProvider>,
      { settings, now: NOW },
    ),
  );

beforeEach(() => {
  installTestDb();
  rehydrateFamily();
  mockParams.k = undefined;
  mockPush.mockClear();
});
afterEach(() => jest.restoreAllMocks());

async function addCode(code: string) {
  await fireEvent.changeText(screen.getByTestId('input-family-code'), code);
  await fireEvent.press(screen.getByTestId('btn-family-add'));
}

describe('Porodica', () => {
  it('shows the empty state first', async () => {
    await open();
    expect(screen.getByTestId('family-empty')).toBeTruthy();
  });

  it('adds a member from a code and shows his day line for the fixed day', async () => {
    await open();
    await addCode(sonCode);
    expect(await screen.findByText('Marko')).toBeTruthy();
    expect(screen.getAllByText('Post na ulju').length).toBeGreaterThan(0);
    expect(screen.getByText(/Podgorica, stanje od 2\.12\./)).toBeTruthy();
    expect(screen.queryByText('Riba dozvoljena')).toBeNull();
    expect(screen.queryByTestId('family-empty')).toBeNull();
  });

  it('adds a member from the whole share message, sentence and link included', async () => {
    await open();
    await addCode(`Ovo je moj kod za Fastself.\n${sonCode}\nfastself://porodica?k=${sonCode}`);
    expect(await screen.findByText('Marko')).toBeTruthy();
  });

  it('speaks of a member in the third person: a day with no fast, and "Danas" only on today', async () => {
    await open();
    await addCode(encodeFamilyCode(familyShareOf(fixtureSettings({ orthodox: false }), 'Ana')));
    expect(await screen.findByText('Danas nema posta')).toBeTruthy();
    expect(screen.getByText('Nijedna od podijeljenih praksi ne traži post za ovaj dan')).toBeTruthy();
    expect(screen.queryByText(/tvoje pravilo/)).toBeNull();
    await fireEvent.press(screen.getByText('Ana'));
    expect(screen.getAllByText('Nema posta').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Danas nema posta')).toHaveLength(1);
  });

  it('refuses an invalid code with an error text and adds nobody', async () => {
    await open();
    await addCode('ovo nije kod');
    expect(screen.getByText('Kod nije ispravan. Zamoli osobu da ti pošalje novi.')).toBeTruthy();
    expect(screen.getByTestId('family-empty')).toBeTruthy();
  });

  it('pre-fills the field from the link param and adds nothing until Dodaj is tapped', async () => {
    mockParams.k = sonCode;
    await open();
    expect(screen.getByTestId('input-family-code').props.value).toBe(sonCode);
    expect(screen.getByTestId('family-link-note')).toBeTruthy();
    expect(screen.getByTestId('family-empty')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('btn-family-add'));
    expect(await screen.findByText('Marko')).toBeTruthy();
  });

  it('says so when a code replaces a member with the same name', async () => {
    await open();
    await addCode(sonCode);
    await screen.findByText('Marko');
    await addCode(encodeFamilyCode(familyShareOf(fixtureSettings({ ramadan: true }), 'marko')));
    expect(await screen.findByText('Kod za marko već postoji. Zamijenili smo ga novim.')).toBeTruthy();
  });

  it('removes a member only after the confirmation', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    await open();
    await addCode(sonCode);
    await fireEvent.press(await screen.findByLabelText(/^Marko, /));
    expect(screen.getByTestId('family-follows')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('btn-family-remove'));
    expect(alert).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('family-detail-today')).toBeTruthy();
    const buttons = alert.mock.calls[0]![2]!;
    await act(async () => buttons.find((b) => b.style === 'destructive')!.onPress!());
    await waitFor(() => expect(screen.getByTestId('family-empty')).toBeTruthy());
    expect(screen.queryByText('Marko')).toBeNull();
  });

  it('keeps Podijeli kod disabled until a name and the consent, then shares the code and the link', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    await open();
    const button = () => screen.getByTestId('btn-family-share');
    await fireEvent.press(button());
    expect(share).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId('input-family-name'), '  Ana ');
    await fireEvent.press(button());
    expect(share).not.toHaveBeenCalled();
    await fireEvent(screen.getByTestId('sw-family-consent'), 'valueChange', true);
    await fireEvent.press(button());
    const code = encodeFamilyCode(familyShareOf(mine, 'Ana'));
    const message = share.mock.calls[0]![0].message!;
    expect(message).toContain(code);
    expect(message).toContain(`fastself://porodica?k=${code}`);
    expect(screen.queryByText(/alergij.*nalog.*:/)).toBeNull();
  });

  it('is reachable from the Profil row', async () => {
    await render(
      withProviders(
        <ToastProvider>
          <ProfilScreen />
        </ToastProvider>,
        { settings: mine, now: NOW },
      ),
    );
    await fireEvent.press(screen.getByTestId('row-family'));
    expect(mockPush).toHaveBeenCalledWith('/porodica');
  });
});
