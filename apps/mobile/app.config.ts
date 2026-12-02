import type { ExpoConfig } from 'expo/config';

const BG = '#03040D';
const LOCATION_TEXT =
  'Lokaciju koristimo jednom, da pronađemo najbliži grad za vaktiju. Koordinate ne čuvamo i ne šaljemo.';
// The EAS project on expo.dev: builds, updates and the env vars (EXPO_PUBLIC_*) live there.
const EAS_PROJECT_ID = '7d792b08-4d45-4e35-8091-cd15a7ad385c';

// Google Sign-In needs the reversed iOS client id as a URL scheme. Locally and in CI (Jest, typecheck) a missing or
// malformed env var skips the plugin. On an iOS EAS build it stops the build instead: without the scheme the app ships
// and Google sign-in fails silently. EAS sets EAS_BUILD and EAS_BUILD_PLATFORM on its workers only.
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const GOOGLE_IOS_URL_SCHEME = GOOGLE_IOS_CLIENT_ID?.endsWith('.apps.googleusercontent.com')
  ? `com.googleusercontent.apps.${GOOGLE_IOS_CLIENT_ID.slice(0, -'.apps.googleusercontent.com'.length)}`
  : undefined;
if (!GOOGLE_IOS_URL_SCHEME && process.env.EAS_BUILD === 'true' && process.env.EAS_BUILD_PLATFORM === 'ios') {
  throw new Error(
    'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID is missing or not an iOS client id (…apps.googleusercontent.com) in this EAS ' +
      'environment. Add it with eas env:create, or Google sign-in on iOS fails without an error.',
  );
}

const config: ExpoConfig = {
  name: 'fastself.ai',
  // Must match the EAS project on expo.dev (@pliskin1s-team/fastselfai, projectId below).
  owner: 'pliskin1s-team',
  slug: 'fastselfai',
  scheme: 'fastself',
  version: '1.1.0',
  // An update reaches only builds with the same version: raise `version` before any build with a native change (D-31).
  runtimeVersion: { policy: 'appVersion' },
  updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` },
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'dark',
  backgroundColor: BG,
  ios: {
    bundleIdentifier: 'ai.fastself.app',
    supportsTablet: false,
    usesAppleSignIn: true,
    config: { usesNonExemptEncryption: false },
    infoPlist: {
      NSLocationWhenInUseUsageDescription: LOCATION_TEXT,
      CFBundleAllowMixedLocalizations: true,
      CFBundleDevelopmentRegion: 'sr',
    },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [],
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
          NSPrivacyAccessedAPITypeReasons: ['C617.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime',
          NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
          NSPrivacyAccessedAPITypeReasons: ['E174.1'],
        },
      ],
    },
  },
  android: {
    package: 'ai.fastself.app',
    adaptiveIcon: {
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
      backgroundColor: BG,
    },
    softwareKeyboardLayoutMode: 'resize',
    predictiveBackGestureEnabled: false,
    permissions: ['ACCESS_COARSE_LOCATION', 'POST_NOTIFICATIONS'],
    blockedPermissions: ['android.permission.ACCESS_BACKGROUND_LOCATION', 'android.permission.RECORD_AUDIO'],
  },
  plugins: [
    // Listed first so its entitlement mod runs last.
    './plugins/with-no-unused-entitlements',
    './plugins/with-no-user-script-sandboxing',
    'expo-router',
    ['expo-splash-screen', { backgroundColor: BG, image: './assets/images/splash-icon.png', imageWidth: 76 }],
    'expo-font',
    'expo-sqlite',
    ['expo-notifications', { color: '#FFC86E' }],
    ['./plugins/with-location-texts', { text: LOCATION_TEXT }],
    [
      'expo-location',
      {
        locationWhenInUsePermission: LOCATION_TEXT,
        locationAlwaysAndWhenInUsePermission: false,
        locationAlwaysPermission: false,
        isIosBackgroundLocationEnabled: false,
        isAndroidBackgroundLocationEnabled: false,
      },
    ],
    ...(GOOGLE_IOS_URL_SCHEME
      ? [['@react-native-google-signin/google-signin', { iosUrlScheme: GOOGLE_IOS_URL_SCHEME }] as [string, object]]
      : []),
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
  extra: { eas: { projectId: EAS_PROJECT_ID } },
};

export default config;
