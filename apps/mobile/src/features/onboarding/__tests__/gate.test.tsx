// First, so it holds the mock from jest.setup.js: expo-router/testing-library replaces it with an empty one.
import * as mockReanimated from 'react-native-reanimated';
import { act, fireEvent, getMockContext, renderRouter, screen } from 'expo-router/testing-library';
import { router, type Href } from 'expo-router';
import { applyDevLink } from '@/lib/dev';
import { signInWithPassword } from '@/lib/auth';
import { getSettings, updateSettings } from '@/store/settings';
import { at, fixtureSettings, installTestDb } from '@/test/utils';
import { freezeClock } from '@/lib/clock';

jest.doMock('react-native-reanimated', () => mockReanimated);
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual<{ default: object }>('react-native-safe-area-context/jest/mock').default,
);
jest.mock('@/theme/fonts', () => ({ ...jest.requireActual('@/theme/fonts'), useAppFonts: () => true }));
jest.mock('@/sync', () => ({ ...jest.requireActual('@/sync'), startSync: () => () => undefined }));
jest.mock('@/notifications', () => ({
  ...jest.requireActual('@/notifications'),
  startNotificationSync: () => () => undefined,
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  useSession: () => ({ user: null, provider: null }),
  hasStoredSession: jest.fn(async () => false),
  signInWithPassword: jest.fn(async () => ({ ok: true })),
  signOut: jest.fn(async () => ({ ok: true })),
}));
jest.mock('@/sync/consents', () => ({
  ...jest.requireActual('@/sync/consents'),
  setConsents: jest.fn(async () => ({ ok: true })),
}));

// The first render loads the whole app directory, which takes longer than 5 s when the full suite runs.
jest.setTimeout(20_000);

const NOW = at('2026-12-02T16:30');

const PUBLIC = /^(index|uslovi|privatnost|dev|\(onboarding\)\/.*)$/;

// Read from the app directory, so a route added later and not listed in the root layout fails here.
const GATED = getMockContext('./src/app')
  .keys()
  .map((file) => file.replace(/^\.\//, '').replace(/\.tsx$/, ''))
  .filter((route) => !route.endsWith('_layout') && !PUBLIC.test(route))
  .map((route) => `/${route}`);

const settle = () => act(async () => jest.runOnlyPendingTimers());

const open = async (initialUrl = '/') => {
  const app = await renderRouter('./src/app', { initialUrl });
  await settle();
  return app;
};

const press = async (testID: string) => {
  await fireEvent.press(screen.getByTestId(testID));
  await settle();
};

const run = async (action: () => unknown) => {
  await act(async () => {
    await action();
  });
  await settle();
};

const v1Install = () => updateSettings({ ...fixtureSettings({ orthodox: true }), safetyAcceptedAt: null });
const passedInstall = () => updateSettings(fixtureSettings({ orthodox: true }));

let errors: jest.SpyInstance;

beforeEach(() => {
  installTestDb();
  freezeClock(NOW);
  errors = jest.spyOn(console, 'error');
});

afterEach(() => {
  // An action no navigator handles (a redirect into a closed route) is reported with console.error.
  expect(errors).not.toHaveBeenCalled();
  errors.mockRestore();
});

describe('safety gate', () => {
  it('finds the tabs, pushed screens and sheets to check', () => {
    expect(GATED).toEqual(
      expect.arrayContaining(['/(tabs)/danas', '/(tabs)/profil', '/prakse', '/nalog', '/(sheets)/brisanje']),
    );
  });

  it.each(GATED)('a fresh install cannot open %s', async (url) => {
    const app = await open(url);
    expect(app.getPathname()).toBe('/welcome');
  });

  it.each(GATED)('an install without the safety step cannot open %s', async (url) => {
    v1Install();
    const app = await open(url);
    expect(app.getPathname()).toBe('/sigurnost');
  });

  it.each(GATED)('after the safety step %s is not sent to onboarding', async (url) => {
    passedInstall();
    const app = await open(url);
    expect(app.getSegments()).not.toContain('(onboarding)');
  });

  it.each(['/uslovi', '/privatnost', '/dev', '/prakse-ne-postoji'])('%s opens before the safety step', async (url) => {
    const app = await open(url);
    expect(app.getPathname()).toBe(url);
  });

  it.each(['/(tabs)/danas', '/nalog', '/(sheets)/brisanje'])('a push to %s stays in onboarding', async (url) => {
    const app = await open();
    errors.mockImplementation(() => undefined);
    await run(() => router.push(url as Href));
    // "/nalog" is also the path of the account step, so that push lands there instead.
    expect(app.getSegments()).toContain('(onboarding)');
    errors.mockClear();
  });
});

describe('account step before the safety step', () => {
  it('"Već imam nalog" then skip shows sigurnost, and its button opens Danas', async () => {
    const app = await open();
    await press('btn-have-account');
    expect(screen.queryByText(/Korak \d od 5/)).toBeNull();
    await press('btn-skip-account');
    expect(screen.queryByTestId('screen-danas')).toBeNull();
    expect(screen.getByTestId('screen-ob-sigurnost')).toBeTruthy();
    expect(screen.queryByText(/Korak \d od 5/)).toBeNull();
    expect(getSettings()).toMatchObject({ onboarded: false, safetyAcceptedAt: null });

    await press('btn-next');
    expect(app.getPathname()).toBe('/danas');
    expect(getSettings()).toMatchObject({ onboarded: true, safetyAcceptedAt: NOW });
  });

  it('a returning sign in continues to sigurnost', async () => {
    const app = await open();
    await press('btn-have-account');
    await fireEvent.changeText(screen.getByTestId('input-email'), 'review@fastself.ai');
    await fireEvent.changeText(screen.getByTestId('input-password'), 'lozinka123');
    await press('btn-auth-submit');
    expect(signInWithPassword).toHaveBeenCalled();
    await press('btn-sync-later');
    expect(app.getPathname()).toBe('/sigurnost');
    expect(getSettings().onboarded).toBe(false);
  });

  it('back from sigurnost returns to the account step', async () => {
    const app = await open();
    await press('btn-have-account');
    await press('btn-skip-account');
    await press('btn-back');
    expect(app.getPathname()).toBe('/nalog');
    expect(app.getSegments()).toContain('(onboarding)');
  });

  it('skips sigurnost when it was already passed', async () => {
    updateSettings({ safetyAcceptedAt: NOW });
    const app = await open();
    await press('btn-have-account');
    await press('btn-skip-account');
    expect(app.getPathname()).toBe('/danas');
  });
});

describe('the five steps', () => {
  it('sigurnost records the acceptance, goes on to dozvole and the account step ends on Danas', async () => {
    updateSettings({ practices: fixtureSettings({ orthodox: true }).practices });
    const app = await open();
    await press('btn-start');
    await press('btn-next');
    await press('btn-next');
    expect(screen.getByText('Korak 3 od 5')).toBeTruthy();
    await press('btn-next');
    expect(app.getPathname()).toBe('/dozvole');
    expect(getSettings()).toMatchObject({ onboarded: false, safetyAcceptedAt: NOW });
    await press('btn-next');
    await press('btn-skip-account');
    expect(app.getPathname()).toBe('/danas');
    expect(getSettings().onboarded).toBe(true);
  });
});

describe('install from before the safety step', () => {
  it('shows only sigurnost, without a step number or a back button, then Danas', async () => {
    v1Install();
    const app = await open();
    expect(screen.getByTestId('screen-ob-sigurnost')).toBeTruthy();
    expect(screen.queryByText(/Korak \d od 5/)).toBeNull();
    expect(screen.queryByTestId('btn-back')).toBeNull();
    expect(router.canGoBack()).toBe(false);

    await press('btn-next');
    expect(app.getPathname()).toBe('/danas');
    expect(getSettings()).toMatchObject({ onboarded: true, safetyAcceptedAt: NOW });
    expect(getSettings().practices.orthodox).toBe(true);
    expect(router.canGoBack()).toBe(false);
  });

  it('the under 18 answer still switches intermittent fasting off', async () => {
    v1Install();
    updateSettings({ practices: fixtureSettings({ orthodox: true, ifOn: true }).practices });
    await open();
    await fireEvent(screen.getByTestId('sw-minor'), 'valueChange', true);
    await press('btn-next');
    expect(getSettings()).toMatchObject({ minor: true, practices: { orthodox: true, ifOn: false } });
  });
});

describe('pushed screens after the safety step', () => {
  it('Profil opens the account screen, not the onboarding account step', async () => {
    passedInstall();
    const app = await open('/(tabs)/profil');
    await press('btn-open-account');
    expect(app.getSegments()).toEqual(['nalog']);
    expect(screen.getByTestId('screen-nalog')).toBeTruthy();
    await press('btn-back');
    expect(app.getPathname()).toBe('/profil');
  });

  it('the legal links on the account step work before the safety step', async () => {
    const app = await open();
    await press('btn-have-account');
    await press('link-terms');
    expect(app.getPathname()).toBe('/uslovi');
    await press('btn-back');
    expect(app.getPathname()).toBe('/nalog');
  });
});

describe('wiping the phone', () => {
  it('from the sheet ends on welcome and closes the tabs', async () => {
    passedInstall();
    const app = await open('/(tabs)/profil');
    await run(() => router.push('/(sheets)/brisanje' as Href));
    await press('btn-confirm-delete');
    expect(app.getPathname()).toBe('/welcome');
    expect(getSettings()).toMatchObject({ onboarded: false, safetyAcceptedAt: null });
    expect(router.canGoBack()).toBe(false);
  });
});

describe('dev link', () => {
  it.each(['danas', 'profil'])('a preset opens the %s tab from welcome', async (tab) => {
    const app = await open();
    await run(() => applyDevLink(`fastself://dev?reset=1&preset=orthodox&date=2026-12-02&time=12:00&tab=${tab}`));
    expect(app.getPathname()).toBe(`/${tab}`);
  });

  it('a reset ends on welcome', async () => {
    passedInstall();
    const app = await open('/(tabs)/kalendar');
    await run(() => applyDevLink('fastself://dev?reset=1&date=2026-12-02&time=16:30'));
    expect(app.getPathname()).toBe('/welcome');
  });

  it('fixture settings start on the tabs', async () => {
    passedInstall();
    const app = await open();
    expect(app.getPathname()).toBe('/danas');
    expect(screen.getByTestId('screen-danas')).toBeTruthy();
  });
});
