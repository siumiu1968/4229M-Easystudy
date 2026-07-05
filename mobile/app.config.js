const expoGoMode = process.env.EASYSTUDY_EXPO_GO === '1';
const googleServicesFile = expoGoMode ? undefined : process.env.EXPO_GOOGLE_SERVICES_JSON;
const googleServiceInfoPlist = expoGoMode ? undefined : process.env.EXPO_GOOGLE_SERVICES_PLIST;
const iosGoogleUrlScheme = expoGoMode ? undefined : process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;

const plugins = [
  'expo-audio',
  [
    'expo-notifications',
    {
      icon: './assets/android-icon-monochrome.png',
      color: '#0B86D1',
      defaultChannel: 'seat-releases',
    },
  ],
  [
    'expo-location',
    {
      locationWhenInUsePermission: 'Allow EasyStudy to use your location to sort nearby study rooms.',
    },
  ],
  [
    'expo-build-properties',
    {
      android: {
        minSdkVersion: 26,
      },
    },
  ],
];

if (googleServicesFile || googleServiceInfoPlist || iosGoogleUrlScheme) {
  const googleSigninPlugin = iosGoogleUrlScheme
    ? [
        '@react-native-google-signin/google-signin',
        {
          iosUrlScheme: iosGoogleUrlScheme,
        },
      ]
    : '@react-native-google-signin/google-signin';

  plugins.push(googleSigninPlugin);
}

module.exports = {
  expo: {
    name: 'EasyStudy',
    slug: 'easystudy',
    scheme: 'easystudy',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    ios: {
      bundleIdentifier: process.env.EXPO_IOS_BUNDLE_IDENTIFIER || 'com.easystudy.app',
      supportsTablet: true,
      infoPlist: {
        NSLocationWhenInUseUsageDescription: 'EasyStudy uses your location only to sort nearby study rooms.',
        NSCameraUsageDescription: 'EasyStudy uses the camera only for seat and student-card verification photos.',
      },
      ...(googleServiceInfoPlist ? { googleServicesFile: googleServiceInfoPlist } : {}),
    },
    android: {
      package: process.env.EXPO_ANDROID_PACKAGE || 'com.easystudy.app',
      permissions: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'CAMERA', 'POST_NOTIFICATIONS'],
      ...(googleServicesFile ? { googleServicesFile } : {}),
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins,
  },
};
