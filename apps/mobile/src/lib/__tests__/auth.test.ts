import { AuthApiError, AuthRetryableFetchError, AuthSessionMissingError } from '@supabase/supabase-js';
import { act, renderHook } from '@testing-library/react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';
import { getDb } from '@/db';
import { kvGet, kvSet } from '@/db/repo/kv';
import { installTestDb } from '@/test/utils';
import { appleToken } from '../api';
import {
  AppleSignInUnavailableError,
  OTP_LIFETIME_SECONDS,
  accountGone,
  hasStoredSession,
  onAuthChange,
  resetAuthForTests,
  sendEmailCode,
  signInApple,
  signInGoogle,
  signInWithPassword,
  signUpWithPassword,
  signOut,
  useSession,
  verifyEmailCode,
} from '../auth';

type AuthCb = (event: string, session: { user: unknown } | null) => void;

const mockAuth = {
  signInWithOtp: jest.fn(),
  verifyOtp: jest.fn(),
  signInWithIdToken: jest.fn(),
  signUp: jest.fn(),
  signInWithPassword: jest.fn(),
  signOut: jest.fn(),
  onAuthStateChange: jest.fn(),
  getSession: jest.fn(),
  getUser: jest.fn(),
};
let mockClient: { auth: typeof mockAuth } | null = null;
let authCb: AuthCb | null = null;
const mockUnsubscribe = jest.fn();

jest.mock('../supabase', () => ({ getSupabase: () => mockClient }));
jest.mock('../api', () => ({ appleToken: jest.fn() }));
jest.mock('expo-apple-authentication', () => ({
  signInAsync: jest.fn(),
  AppleAuthenticationScope: { EMAIL: 1, FULL_NAME: 0 },
}));
jest.mock('expo-crypto', () => ({
  randomUUID: () => 'raw-nonce',
  digestStringAsync: jest.fn(async (_alg: string, value: string) => `hash(${value})`),
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
}));

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
  },
  statusCodes: {
    SIGN_IN_CANCELLED: '12501',
    IN_PROGRESS: 'ASYNC_OP_IN_PROGRESS',
    PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
    SIGN_IN_REQUIRED: '4',
    NULL_PRESENTER: 'NULL_PRESENTER',
  },
  isErrorWithCode: (e: unknown) => typeof e === 'object' && e !== null && 'code' in e,
  isSuccessResponse: (r: { type: string }) => r.type === 'success',
}));

const signInAsync = AppleAuthentication.signInAsync as jest.Mock;
const gsi = GoogleSignin as unknown as Record<'configure' | 'hasPlayServices' | 'signIn' | 'signOut', jest.Mock>;
const ENV_KEYS = ['EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID', 'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID'] as const;
const savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};
const mockAppleToken = appleToken as jest.Mock;

const user = (id: string, provider = 'email') => ({ id, app_metadata: { provider } });
const emit = (event: string, u: ReturnType<typeof user> | null) =>
  act(() => {
    authCb?.(event, u ? { user: u } : null);
  });

const apiError = (code: string, status: number) => new AuthApiError('x', status, code);

beforeEach(() => {
  installTestDb();
  resetAuthForTests();
  authCb = null;
  mockUnsubscribe.mockReset();
  Object.values(mockAuth).forEach((fn) => fn.mockReset());
  mockAuth.onAuthStateChange.mockImplementation((cb: AuthCb) => {
    authCb = cb;
    return { data: { subscription: { unsubscribe: mockUnsubscribe } } };
  });
  mockAuth.signInWithOtp.mockResolvedValue({ error: null });
  mockAuth.verifyOtp.mockResolvedValue({ error: null });
  mockAuth.signInWithIdToken.mockResolvedValue({ error: null });
  mockAuth.signOut.mockResolvedValue({ error: null });
  mockAppleToken.mockReset();
  mockAppleToken.mockResolvedValue({ ok: true, data: null });
  signInAsync.mockReset();
  Object.values(gsi).forEach((fn) => fn.mockReset());
  gsi.hasPlayServices.mockResolvedValue(true);
  gsi.signOut.mockResolvedValue(null);
  gsi.signIn.mockResolvedValue({ type: 'success', data: { idToken: 'g-id-token' } });
  ENV_KEYS.forEach((k) => {
    savedEnv[k] = process.env[k];
  });
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = 'web-id';
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID = 'ios-id';
  mockClient = { auth: mockAuth };
});

afterEach(() => {
  ENV_KEYS.forEach((k) => {
    if (savedEnv[k] === undefined) delete process.env[k];
    else process.env[k] = savedEnv[k];
  });
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('without a Supabase client', () => {
  beforeEach(() => {
    mockClient = null;
  });

  it('answers server everywhere and has no session', async () => {
    expect(await sendEmailCode('a@b.co')).toEqual({ ok: false, error: 'server' });
    expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'server' });
    expect(await signOut()).toEqual({ ok: false, error: 'server' });
    expect(await signInApple()).toEqual({ ok: false, error: 'server' });
    expect(signInAsync).not.toHaveBeenCalled();
    const { result } = await renderHook(() => useSession());
    expect(result.current).toEqual({ user: null, provider: null });
  });

  it('has no stored session and no account that is gone', async () => {
    kvSet(getDb(), 'auth_user_id', 'u1');
    expect(await hasStoredSession()).toBe(false);
    expect(await accountGone()).toBe(false);
  });
});

describe('hasStoredSession', () => {
  it('is true for a session, and for a stored one whose refresh failed', async () => {
    mockAuth.getSession.mockResolvedValueOnce({ data: { session: { user: user('u1') } }, error: null });
    expect(await hasStoredSession()).toBe(true);
    mockAuth.getSession.mockResolvedValueOnce({
      data: { session: null },
      error: new AuthRetryableFetchError('net', 0),
    });
    expect(await hasStoredSession()).toBe(true);
  });

  it('is false with neither a session nor an error', async () => {
    mockAuth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    expect(await hasStoredSession()).toBe(false);
  });

  it('falls back to kv auth_user_id when getSession throws', async () => {
    mockAuth.getSession.mockRejectedValue(new Error('storage'));
    expect(await hasStoredSession()).toBe(false);
    kvSet(getDb(), 'auth_user_id', 'u1');
    expect(await hasStoredSession()).toBe(true);
  });
});

describe('accountGone', () => {
  it('is true only when the server says the user does not exist', async () => {
    mockAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: new AuthApiError('User from sub claim in JWT does not exist', 403, 'user_not_found'),
    });
    expect(await accountGone()).toBe(true);
  });

  it.each([
    ['no session', { data: { user: null }, error: new AuthSessionMissingError() }],
    ['another auth error', { data: { user: null }, error: apiError('bad_jwt', 401) }],
    ['a network error', { data: { user: null }, error: new AuthRetryableFetchError('net', 0) }],
    ['a user that exists', { data: { user: user('u1') }, error: null }],
  ])('is false for %s', async (_name, answer) => {
    mockAuth.getUser.mockResolvedValue(answer);
    expect(await accountGone()).toBe(false);
  });

  it('is false when getUser throws', async () => {
    mockAuth.getUser.mockRejectedValue(new Error('boom'));
    expect(await accountGone()).toBe(false);
  });
});

describe('sendEmailCode', () => {
  it('trims and lower-cases the email and asks for account creation', async () => {
    expect(await sendEmailCode('  Ana@Example.COM ')).toEqual({ ok: true });
    expect(mockAuth.signInWithOtp).toHaveBeenCalledWith({
      email: 'ana@example.com',
      options: { shouldCreateUser: true },
    });
  });

  it.each(['', 'ana', 'ana@', '@x.co', 'a b@x.co', 'ana@x'])('never sends %j to the client', async (bad) => {
    expect(await sendEmailCode(bad)).toEqual({ ok: false, error: 'invalid_email' });
    expect(mockAuth.signInWithOtp).not.toHaveBeenCalled();
  });

  it.each([
    [new AuthRetryableFetchError('net', 0), 'offline'],
    [new AuthRetryableFetchError('down', 503), 'server'],
    [apiError('over_email_send_rate_limit', 429), 'rate_limited'],
    [apiError('over_request_rate_limit', 429), 'rate_limited'],
    [apiError('anything', 429), 'rate_limited'],
    [apiError('email_address_invalid', 400), 'invalid_email'],
    [apiError('validation_failed', 422), 'invalid_email'],
    [apiError('unexpected_failure', 500), 'server'],
  ])('maps %p to %s', async (error, expected) => {
    mockAuth.signInWithOtp.mockResolvedValue({ error });
    expect(await sendEmailCode('a@b.co')).toEqual({ ok: false, error: expected });
  });

  it('maps a thrown error too', async () => {
    mockAuth.signInWithOtp.mockRejectedValue(new AuthRetryableFetchError('net', 0));
    expect(await sendEmailCode('a@b.co')).toEqual({ ok: false, error: 'offline' });
  });
});

describe('verifyEmailCode', () => {
  it('verifies a trimmed 6 digit code for the normalised email', async () => {
    expect(await verifyEmailCode(' A@B.co ', ' 123456 ')).toEqual({ ok: true });
    expect(mockAuth.verifyOtp).toHaveBeenCalledWith({ email: 'a@b.co', token: '123456', type: 'email' });
  });

  it.each(['', '12345', '1234567', 'abcdef', '12 456'])('rejects %j without a network call', async (bad) => {
    expect(await verifyEmailCode('a@b.co', bad)).toEqual({ ok: false, error: 'invalid_code' });
    expect(mockAuth.verifyOtp).not.toHaveBeenCalled();
  });

  it('maps network and rate limit errors', async () => {
    mockAuth.verifyOtp.mockResolvedValueOnce({ error: new AuthRetryableFetchError('net', 0) });
    expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'offline' });
    mockAuth.verifyOtp.mockResolvedValueOnce({ error: apiError('over_request_rate_limit', 429) });
    expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'rate_limited' });
    mockAuth.verifyOtp.mockResolvedValueOnce({ error: apiError('unexpected_failure', 500) });
    expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'server' });
  });

  describe('otp_expired', () => {
    beforeEach(() => {
      jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
      jest.setSystemTime(new Date('2026-12-01T10:00:00Z'));
      mockAuth.verifyOtp.mockResolvedValue({ error: apiError('otp_expired', 403) });
    });

    it('is invalid_code when no code was sent from this install', async () => {
      expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'invalid_code' });
    });

    it('is invalid_code within the code lifetime', async () => {
      await sendEmailCode('a@b.co');
      jest.setSystemTime(Date.now() + (OTP_LIFETIME_SECONDS - 1) * 1000);
      expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'invalid_code' });
    });

    it('is expired after the code lifetime, whatever the case of the email', async () => {
      await sendEmailCode('A@B.co');
      jest.setSystemTime(Date.now() + OTP_LIFETIME_SECONDS * 1000);
      expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'expired' });
    });

    it('does not count a failed send', async () => {
      mockAuth.signInWithOtp.mockResolvedValue({ error: apiError('over_email_send_rate_limit', 429) });
      await sendEmailCode('a@b.co');
      jest.setSystemTime(Date.now() + 700_000);
      expect(await verifyEmailCode('a@b.co', '123456')).toEqual({ ok: false, error: 'invalid_code' });
    });
  });
});

describe('signInApple', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'ios');
  });

  it('gives Apple the hashed nonce and Supabase the raw one, then hands over the authorization code', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', authorizationCode: 'auth-code' });
    expect(await signInApple()).toEqual({ ok: true });
    expect(signInAsync).toHaveBeenCalledWith({ requestedScopes: [1], nonce: 'hash(raw-nonce)' });
    expect(mockAuth.signInWithIdToken).toHaveBeenCalledWith({
      provider: 'apple',
      token: 'id-token',
      nonce: 'raw-nonce',
    });
    expect(mockAppleToken).toHaveBeenCalledWith('auth-code');
  });

  it('still succeeds when appleToken fails or rejects', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', authorizationCode: 'auth-code' });
    mockAppleToken.mockResolvedValueOnce({ ok: false, error: 'offline' });
    expect(await signInApple()).toEqual({ ok: true });
    mockAppleToken.mockRejectedValueOnce(new Error('boom'));
    expect(await signInApple()).toEqual({ ok: true });
  });

  it('skips appleToken when there is no authorization code', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', authorizationCode: null });
    expect(await signInApple()).toEqual({ ok: true });
    expect(mockAppleToken).not.toHaveBeenCalled();
  });

  it('gives cancelled when the user cancels', async () => {
    signInAsync.mockRejectedValue(Object.assign(new Error('x'), { code: 'ERR_REQUEST_CANCELED' }));
    expect(await signInApple()).toEqual({ ok: false, error: 'cancelled' });
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('gives server for another Apple failure and for a missing identity token', async () => {
    signInAsync.mockRejectedValueOnce(new Error('x'));
    expect(await signInApple()).toEqual({ ok: false, error: 'server' });
    signInAsync.mockResolvedValueOnce({ identityToken: null, authorizationCode: 'c' });
    expect(await signInApple()).toEqual({ ok: false, error: 'server' });
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('maps a Supabase error and does not call appleToken', async () => {
    signInAsync.mockResolvedValue({ identityToken: 'id-token', authorizationCode: 'auth-code' });
    mockAuth.signInWithIdToken.mockResolvedValue({ error: new AuthRetryableFetchError('net', 0) });
    expect(await signInApple()).toEqual({ ok: false, error: 'offline' });
    expect(mockAppleToken).not.toHaveBeenCalled();
  });

  it('throws on Android and calls nothing', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await expect(signInApple()).rejects.toBeInstanceOf(AppleSignInUnavailableError);
    expect(signInAsync).not.toHaveBeenCalled();
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });
});

describe('signInGoogle', () => {
  const libError = (code: string) => Object.assign(new Error('x'), { code });

  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'ios');
  });

  it('signs in with the ID token only and configures once', async () => {
    expect(await signInGoogle()).toEqual({ ok: true });
    expect(await signInGoogle()).toEqual({ ok: true });
    expect(mockAuth.signInWithIdToken).toHaveBeenCalledWith({ provider: 'google', token: 'g-id-token' });
    expect(gsi.configure).toHaveBeenCalledTimes(1);
    expect(gsi.configure).toHaveBeenCalledWith({ webClientId: 'web-id', iosClientId: 'ios-id' });
    expect(gsi.signOut).toHaveBeenCalledTimes(2);
  });

  it('passes no iosClientId on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    delete process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
    expect(await signInGoogle()).toEqual({ ok: true });
    expect(gsi.configure).toHaveBeenCalledWith({ webClientId: 'web-id' });
  });

  it('gives cancelled and no Supabase call when the dialog is closed', async () => {
    gsi.signIn.mockResolvedValue({ type: 'cancelled', data: null });
    expect(await signInGoogle()).toEqual({ ok: false, error: 'cancelled' });
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('gives server without an ID token', async () => {
    gsi.signIn.mockResolvedValue({ type: 'success', data: { idToken: null } });
    expect(await signInGoogle()).toEqual({ ok: false, error: 'server' });
    expect(mockAuth.signInWithIdToken).not.toHaveBeenCalled();
  });

  it('gives offline for a network error from Supabase and from the library', async () => {
    mockAuth.signInWithIdToken.mockResolvedValueOnce({ error: new AuthRetryableFetchError('net', 0) });
    expect(await signInGoogle()).toEqual({ ok: false, error: 'offline' });
    gsi.signIn.mockRejectedValueOnce(libError('7'));
    expect(await signInGoogle()).toEqual({ ok: false, error: 'offline' });
  });

  it('gives server without a client and never calls the library', async () => {
    mockClient = null;
    expect(await signInGoogle()).toEqual({ ok: false, error: 'server' });
    expect(gsi.signOut).not.toHaveBeenCalled();
    expect(gsi.signIn).not.toHaveBeenCalled();
    expect(gsi.configure).not.toHaveBeenCalled();
  });

  it('gives server without the web client id, before configure', async () => {
    delete process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    expect(await signInGoogle()).toEqual({ ok: false, error: 'server' });
    expect(gsi.configure).not.toHaveBeenCalled();
  });

  it('gives server on iOS without the iOS client id', async () => {
    delete process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
    expect(await signInGoogle()).toEqual({ ok: false, error: 'server' });
    expect(gsi.configure).not.toHaveBeenCalled();
  });

  it('gives server when Play services are missing', async () => {
    gsi.hasPlayServices.mockRejectedValue(libError('PLAY_SERVICES_NOT_AVAILABLE'));
    expect(await signInGoogle()).toEqual({ ok: false, error: 'server' });
    expect(gsi.signIn).not.toHaveBeenCalled();
  });

  it('gives cancelled for a second tap while a sign-in runs', async () => {
    gsi.signIn.mockRejectedValue(libError('ASYNC_OP_IN_PROGRESS'));
    expect(await signInGoogle()).toEqual({ ok: false, error: 'cancelled' });
  });

  it('still signs in when the best effort sign-out rejects', async () => {
    gsi.signOut.mockRejectedValue(new Error('x'));
    expect(await signInGoogle()).toEqual({ ok: true });
  });

  it.each([
    [apiError('validation_failed', 400), 'server'],
    [new AuthApiError('x', 400, undefined), 'server'],
    [apiError('anything', 429), 'rate_limited'],
    [apiError('over_request_rate_limit', 429), 'rate_limited'],
    [new AuthRetryableFetchError('down', 503), 'server'],
  ])('maps the Supabase error %p to %s', async (error, expected) => {
    mockAuth.signInWithIdToken.mockResolvedValue({ error });
    expect(await signInGoogle()).toEqual({ ok: false, error: expected });
  });
});

describe('signUpWithPassword', () => {
  const session = { access_token: 'x' };

  it('creates the account with a normalised email and succeeds with a session', async () => {
    mockAuth.signUp.mockResolvedValue({ data: { user: { identities: [{}] }, session }, error: null });
    expect(await signUpWithPassword('  Ana@Primjer.ME ', 'tajna1234')).toEqual({ ok: true });
    expect(mockAuth.signUp).toHaveBeenCalledWith({ email: 'ana@primjer.me', password: 'tajna1234' });
  });

  it('checks the email and the password length on the device first', async () => {
    expect(await signUpWithPassword('ana', 'tajna1234')).toEqual({ ok: false, error: 'invalid_email' });
    expect(await signUpWithPassword('ana@primjer.me', 'kratka')).toEqual({ ok: false, error: 'weak_password' });
    expect(mockAuth.signUp).not.toHaveBeenCalled();
  });

  it('tells a taken email, a weak password, a missing confirmation and the network apart', async () => {
    mockAuth.signUp.mockResolvedValueOnce({ data: {}, error: apiError('user_already_exists', 422) });
    expect(await signUpWithPassword('a@b.co', 'tajna1234')).toEqual({ ok: false, error: 'email_taken' });
    mockAuth.signUp.mockResolvedValueOnce({ data: { user: { identities: [] }, session: null }, error: null });
    expect(await signUpWithPassword('a@b.co', 'tajna1234')).toEqual({ ok: false, error: 'email_taken' });
    mockAuth.signUp.mockResolvedValueOnce({ data: {}, error: apiError('weak_password', 422) });
    expect(await signUpWithPassword('a@b.co', 'tajna1234')).toEqual({ ok: false, error: 'weak_password' });
    mockAuth.signUp.mockResolvedValueOnce({ data: { user: { identities: [{}] }, session: null }, error: null });
    expect(await signUpWithPassword('a@b.co', 'tajna1234')).toEqual({ ok: false, error: 'confirm_email' });
    mockAuth.signUp.mockRejectedValueOnce(new AuthRetryableFetchError('net', 0));
    expect(await signUpWithPassword('a@b.co', 'tajna1234')).toEqual({ ok: false, error: 'offline' });
  });
});

describe('signInWithPassword', () => {
  it('signs in with the normalised email', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: {}, error: null });
    expect(await signInWithPassword('Ana@Primjer.me', 'tajna1234')).toEqual({ ok: true });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({ email: 'ana@primjer.me', password: 'tajna1234' });
  });

  it('maps wrong credentials, rate limits, server errors and an empty password', async () => {
    expect(await signInWithPassword('a@b.co', '')).toEqual({ ok: false, error: 'invalid_credentials' });
    mockAuth.signInWithPassword.mockResolvedValueOnce({ data: {}, error: apiError('invalid_credentials', 400) });
    expect(await signInWithPassword('a@b.co', 'x')).toEqual({ ok: false, error: 'invalid_credentials' });
    mockAuth.signInWithPassword.mockResolvedValueOnce({ data: {}, error: apiError('over_request_rate_limit', 429) });
    expect(await signInWithPassword('a@b.co', 'x')).toEqual({ ok: false, error: 'rate_limited' });
    mockAuth.signInWithPassword.mockResolvedValueOnce({ data: {}, error: new AuthRetryableFetchError('gw', 502) });
    expect(await signInWithPassword('a@b.co', 'x')).toEqual({ ok: false, error: 'server' });
  });

  it('answers server without a client', async () => {
    mockClient = null;
    expect(await signInWithPassword('a@b.co', 'x')).toEqual({ ok: false, error: 'server' });
    expect(await signUpWithPassword('a@b.co', 'tajna1234')).toEqual({ ok: false, error: 'server' });
  });
});

describe('signOut', () => {
  it('signs out of this device only', async () => {
    expect(await signOut()).toEqual({ ok: true });
    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('signs out of Google after a Google sign-in, and still succeeds when that rejects', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await signInGoogle();
    gsi.signOut.mockClear();
    gsi.signOut.mockRejectedValue(new Error('x'));
    expect(await signOut()).toEqual({ ok: true });
    expect(gsi.signOut).toHaveBeenCalledTimes(1);
    expect(mockAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('never touches the Google library for an email user', async () => {
    expect(await signOut()).toEqual({ ok: true });
    expect(gsi.signOut).not.toHaveBeenCalled();
  });

  it('ends signed out locally when the revoke fails or throws', async () => {
    const { result } = await renderHook(() => useSession());
    await emit('SIGNED_IN', user('u1'));
    expect(result.current.user).not.toBeNull();
    mockAuth.signOut.mockResolvedValue({ error: new AuthRetryableFetchError('net', 0) });
    await act(async () => {
      expect(await signOut()).toEqual({ ok: true });
    });
    expect(result.current).toEqual({ user: null, provider: null });
    expect(kvGet(getDb(), 'auth_user_id')).toBeNull();
    await emit('SIGNED_IN', user('u1'));
    mockAuth.signOut.mockRejectedValue(new Error('boom'));
    await act(async () => {
      expect(await signOut()).toEqual({ ok: true });
    });
    expect(result.current.user).toBeNull();
  });
});

describe('useSession', () => {
  it('follows SIGNED_IN, TOKEN_REFRESHED and SIGNED_OUT and tells Apple from email', async () => {
    const { result } = await renderHook(() => useSession());
    expect(result.current).toEqual({ user: null, provider: null });
    await emit('SIGNED_IN', user('u1', 'email'));
    expect(result.current.provider).toBe('email');
    expect(result.current.user?.id).toBe('u1');
    await emit('SIGNED_OUT', null);
    expect(result.current).toEqual({ user: null, provider: null });
    await emit('SIGNED_IN', user('u2', 'apple'));
    expect(result.current.provider).toBe('apple');
    await emit('SIGNED_IN', user('u4', 'google'));
    expect(result.current.provider).toBe('google');
  });

  it('keeps the same snapshot object on a token refresh', async () => {
    const { result } = await renderHook(() => useSession());
    await emit('SIGNED_IN', user('u1'));
    const before = result.current;
    await emit('TOKEN_REFRESHED', user('u1'));
    expect(result.current).toBe(before);
    await emit('SIGNED_IN', user('u3'));
    expect(result.current).not.toBe(before);
  });

  it('starts the one auth subscription lazily and only once', async () => {
    expect(mockAuth.onAuthStateChange).not.toHaveBeenCalled();
    await renderHook(() => useSession());
    await renderHook(() => useSession());
    expect(mockAuth.onAuthStateChange).toHaveBeenCalledTimes(1);
  });

  it('keeps auth_user_id in kv in step, and never the email', async () => {
    await renderHook(() => useSession());
    await emit('SIGNED_IN', { ...user('u1'), email: 'ana@example.com' } as ReturnType<typeof user>);
    expect(kvGet(getDb(), 'auth_user_id')).toBe('u1');
    await emit('TOKEN_REFRESHED', user('u1'));
    expect(kvGet(getDb(), 'auth_user_id')).toBe('u1');
    await emit('SIGNED_OUT', null);
    expect(kvGet(getDb(), 'auth_user_id')).toBeNull();
  });
});

describe('onAuthChange', () => {
  it('calls the listener with the new session until unsubscribed', async () => {
    const listener = jest.fn();
    const off = onAuthChange(listener);
    await emit('SIGNED_IN', user('u1', 'apple'));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0][0]).toMatchObject({ provider: 'apple' });
    off();
    await emit('SIGNED_OUT', null);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
