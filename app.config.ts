import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Desi Stories: Hindi Kahaniya',
  slug: 'desi-stories-hindi-kahaniya',
  version: '6.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'desistories',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#FBF8F3',
  platforms: ['ios', 'android'],
  ios: {
    icon: './assets/images/icon.png',
    supportsTablet: true,
  },
  android: {
    versionCode: 100,
    adaptiveIcon: {
      backgroundColor: '#E4D9CE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
    },
    predictiveBackGestureEnabled: false,
    package: 'love_story_games.love_story_app.love_stories.love_story_shayari.love',
  },
  web: {
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    './plugins/with-release-build',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#F7F2EA',
        imageWidth: 96,
        dark: {
          backgroundColor: '#0F0D0C',
        },
      },
    ],
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: 'ca-app-pub-9461789746935863~3013449606',
        iosAppId: 'ca-app-pub-3940256099942544~1444665636',
      },
    ],
    './plugins/with-disable-native-ad-validator',
    'expo-tracking-transparency',
    [
      'expo-audio',
      {
        // Playback only: never ask for the microphone.
        microphonePermission: false,
        recordAudioAndroid: false,
        enableBackgroundRecording: false,
        // In-app listening only; no foreground service or notification.
        enableBackgroundPlayback: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    ads: {
      provider: 'admob',
      testMode: false,
      zones: {
        appOpen: 'ca-app-pub-9461789746935863/1843854077',
        interstitial: 'ca-app-pub-9461789746935863/6562097784',
        banner: 'ca-app-pub-9461789746935863/7495620097',
        native: 'ca-app-pub-9461789746935863/4470017414',
        rewarded: 'ca-app-pub-9461789746935863/3229357435',
      },
      interstitialCapPerSession: 3,
      interstitialOnFirstOpen: false,
    },
  },
};

export default config;
