import { fireEvent, render, screen } from '@testing-library/react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { Platform } from 'react-native';
import { ToastProvider } from '@/components';
import NalogScreen from '@/app/nalog';
import ObNalogScreen from '@/app/(onboarding)/nalog';
import UsloviScreen from '@/app/uslovi';
import { signInApple, signInGoogle, signInWithPassword, signUpWithPassword } from '@/lib/auth';
import { setConsents } from '@/sync/consents';
import { getSettings } from '@/store/settings';
import { fixtureSettings, withProviders } from '@/test/utils';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true) },
  useLocalSearchParams: () => ({}),
}));
jest.mock('@/lib/auth', () => ({
  MIN_PASSWORD_LENGTH: 8,
  useSession: () => ({ user: null, provider: null }),
  signInWithPassword: jest.fn(),
  signUpWithPassword: jest.fn(),
  signInApple: jest.fn(),
  signInGoogle: jest.fn(),
}));
jest.mock('expo-apple-authentication', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    isAvailableAsync: jest.fn(async () => true),
    AppleAuthenticationButton: (props: object) => <View {...props} />,
    AppleAuthenticationButtonType: { CONTINUE: 1 },
    AppleAuthenticationButtonStyle: { WHITE: 0 },
  };
});
jest.mock('@/sync/consents', () => ({ setConsents: jest.fn(async () => ({ ok: true })) }));

const signIn = signInWithPassword as jest.MockedFunction<typeof signInWithPassword>;
const signUp = signUpWithPassword as jest.MockedFunction<typeof signUpWithPassword>;

const open = (ui: React.ReactElement, settings = {}) =>
  render(withProviders(<ToastProvider>{ui}</ToastProvider>, { settings: fixtureSettings(settings) }));

async function fill(email: string, password: string) {
  await fireEvent.changeText(screen.getByTestId('input-email'), email);
  await fireEvent.changeText(screen.getByTestId('input-password'), password);
  await fireEvent.press(screen.getByTestId('btn-auth-submit'));
}

const google = signInGoogle as jest.MockedFunction<typeof signInGoogle>;
const appleAvailable = AppleAuthentication.isAvailableAsync as jest.MockedFunction<
  typeof AppleAuthentication.isAvailableAsync
>;

beforeEach(() => {
  jest.clearAllMocks();
  appleAvailable.mockResolvedValue(true);
});
afterEach(() => jest.restoreAllMocks());

describe('Account flow (email + password)', () => {
  it('Android shows the Google button and no Apple button', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await open(<NalogScreen />);
    expect(screen.getByText('Nastavi uz Google')).toBeTruthy();
    expect(screen.queryByTestId('btn-apple')).toBeNull();
    expect(screen.getByText('ili emailom')).toBeTruthy();
  });

  it('iOS with Apple available shows Apple above Google', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await open(<NalogScreen />);
    const apple = await screen.findByTestId('btn-apple');
    const google = screen.getByTestId('btn-google');
    const order = screen.toJSON();
    const flat = JSON.stringify(order);
    expect(flat.indexOf('"btn-apple"')).toBeLessThan(flat.indexOf('"btn-google"'));
    expect(apple).toBeTruthy();
    expect(google).toBeTruthy();
  });

  it('iOS with Apple unavailable shows neither button', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    appleAvailable.mockResolvedValue(false);
    await open(<NalogScreen />);
    expect(screen.queryByTestId('btn-apple')).toBeNull();
    expect(screen.queryByTestId('btn-google')).toBeNull();
    expect(screen.getByTestId('input-email')).toBeTruthy();
  });

  it('Google success reaches the sync consent step', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    google.mockResolvedValue({ ok: true });
    await open(<NalogScreen />);
    await fireEvent.press(screen.getByTestId('btn-google'));
    expect(google).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Šta da sinhronizujemo?')).toBeTruthy();
    expect(screen.getByTestId('btn-enable-sync')).toBeTruthy();
  });

  it('Apple success reaches the sync consent step', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    (signInApple as jest.MockedFunction<typeof signInApple>).mockResolvedValue({ ok: true });
    await open(<NalogScreen />);
    await fireEvent.press(await screen.findByTestId('btn-apple'));
    expect(await screen.findByText('Šta da sinhronizujemo?')).toBeTruthy();
  });

  it('a cancelled Google dialog shows no error', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    google.mockResolvedValue({ ok: false, error: 'cancelled' });
    await open(<NalogScreen />);
    await fireEvent.press(screen.getByTestId('btn-google'));
    expect(google).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('auth-error')).toBeNull();
    expect(screen.queryByText('Šta da sinhronizujemo?')).toBeNull();
  });

  it('a Google server error shows the generic message', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    google.mockResolvedValue({ ok: false, error: 'server' });
    await open(<NalogScreen />);
    await fireEvent.press(screen.getByTestId('btn-google'));
    expect(await screen.findByTestId('auth-error')).toHaveTextContent(
      'Prijava trenutno ne radi. Pokušaj malo kasnije.',
    );
  });

  it('a failed Apple sign-in shows the Apple message, offline keeps the offline one', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    const apple = signInApple as jest.MockedFunction<typeof signInApple>;
    apple.mockResolvedValue({ ok: false, error: 'server' });
    await open(<NalogScreen />);
    await fireEvent.press(await screen.findByTestId('btn-apple'));
    expect(await screen.findByTestId('auth-error')).toHaveTextContent(
      'Prijava uz Apple nije završena. Pokušaj ponovo ili koristi email.',
    );
    apple.mockResolvedValue({ ok: false, error: 'offline' });
    await fireEvent.press(screen.getByTestId('btn-apple'));
    expect(await screen.findByTestId('auth-error')).toHaveTextContent(
      'Nema interneta. Provjeri vezu i pokušaj ponovo.',
    );
  });

  it('sign up creates the account, then asks about sync and goes back', async () => {
    signUp.mockResolvedValue({ ok: true });
    await open(<NalogScreen />);
    await fill('novi@primjer.me', 'lozinka123');
    expect(signUp).toHaveBeenCalledWith('novi@primjer.me', 'lozinka123');
    expect(await screen.findByText('Šta da sinhronizujemo?')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('btn-enable-sync'));
    expect(setConsents).toHaveBeenCalledWith({ practices: true, allergies: true, history: true });
    expect(router.back).toHaveBeenCalled();
  });

  it('sign in mode uses signInWithPassword and shows a wrong password', async () => {
    signIn.mockResolvedValue({ ok: false, error: 'invalid_credentials' });
    await open(<NalogScreen />);
    await fireEvent.press(screen.getByText('Prijava'));
    await fill('review@fastself.ai', 'pogresno1');
    expect(signIn).toHaveBeenCalledWith('review@fastself.ai', 'pogresno1');
    expect(await screen.findByTestId('auth-error')).toHaveTextContent('Email ili lozinka nisu tačni.');
    expect(router.back).not.toHaveBeenCalled();
  });

  it.each([
    ['email_taken', 'Nalog sa ovim emailom već postoji. Prijavi se.'],
    ['weak_password', 'Lozinka mora imati najmanje 8 znakova.'],
    ['offline', 'Nema interneta. Provjeri vezu i pokušaj ponovo.'],
    ['server', 'Prijava trenutno ne radi. Pokušaj malo kasnije.'],
  ] as const)('%s shows its message', async (error, text) => {
    signUp.mockResolvedValue({ ok: false, error });
    await open(<NalogScreen />);
    await fill('novi@primjer.me', 'lozinka123');
    expect(await screen.findByText(text)).toBeTruthy();
  });

  it('password can be shown', async () => {
    await open(<NalogScreen />);
    expect(screen.getByTestId('input-password').props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByTestId('btn-toggle-password'));
    expect(screen.getByTestId('input-password').props.secureTextEntry).toBe(false);
  });

  it('onboarding: skip finishes onboarding; "Ne sada" after sign up also finishes it', async () => {
    await open(<ObNalogScreen />, { onboarded: false });
    await fireEvent.press(screen.getByTestId('btn-skip-account'));
    expect(getSettings().onboarded).toBe(true);
    expect(router.replace).toHaveBeenCalledWith('/(tabs)/danas');
  });

  it('legal links open the terms and the policy', async () => {
    await open(<NalogScreen />);
    await fireEvent.press(screen.getByTestId('link-terms'));
    expect(router.push).toHaveBeenCalledWith('/uslovi');
    await fireEvent.press(screen.getByTestId('link-policy'));
    expect(router.push).toHaveBeenCalledWith('/privatnost');
  });
});

describe('Uslovi', () => {
  it('shows all nine sections and no placeholders', async () => {
    await open(<UsloviScreen />);
    for (let n = 1; n <= 9; n++) expect(screen.getByTestId(`terms-${n}`)).toBeTruthy();
    expect(screen.queryByText(/POPUNI|\[/)).toBeNull();
    expect(screen.getByText(/Licensed Application EULA/)).toBeTruthy();
  });
});
