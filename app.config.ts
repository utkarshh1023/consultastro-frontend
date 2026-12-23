import type { ExpoConfig } from 'expo/config'

const site = process.env.EXPO_PUBLIC_SITE_URL ? new URL(process.env.EXPO_PUBLIC_SITE_URL).host : null
const project = process.env.EAS_PROJECT_ID
const demo = process.env.EXPO_PUBLIC_DEMO === '1' // a separate app, so it never blocks or replaces the real one
const release = process.env.APP_ENV === 'production' || process.env.APP_ENV === 'preview'
const api = process.env.EXPO_PUBLIC_API_URL ?? ''
if (release && !demo && (!api.startsWith('https://') || api.includes('example.com'))) throw new Error('Set EXPO_PUBLIC_API_URL to your live https backend before building a release. An app without it cannot open anything.')

const config: ExpoConfig = {
  name: demo ? 'consultASTRO Demo' : 'consultASTRO',
  slug: 'consultastro',
  owner: process.env.EXPO_OWNER,
  scheme: 'consultastro',
  version: '1.0.0',
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',
  backgroundColor: '#080a14',
  ios: {
    bundleIdentifier: process.env.APP_IOS_BUNDLE_ID || 'com.consultastro.app',
    buildNumber: process.env.APP_BUILD_NUMBER || '1',
    supportsTablet: true,
    ...(site && { associatedDomains: [`applinks:${site}`] }),
    infoPlist: { ITSAppUsesNonExemptEncryption: false, LSApplicationQueriesSchemes: ['tez', 'phonepe', 'paytmmp', 'credpay', 'whatsapp'], CFBundleAllowMixedLocalizations: true },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyAccessedAPITypes: [
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp', NSPrivacyAccessedAPITypeReasons: ['C617.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime', NSPrivacyAccessedAPITypeReasons: ['35F9.1'] },
      ],
    },
  },
  android: {
    package: demo ? 'com.consultastro.app.demo' : process.env.APP_ANDROID_PACKAGE || 'com.consultastro.app',
    versionCode: Number(process.env.APP_BUILD_NUMBER || 1),
    adaptiveIcon: { foregroundImage: './assets/adaptive-foreground.png', monochromeImage: './assets/adaptive-monochrome.png', backgroundColor: '#0a0e24' },
    allowBackup: false, // sign-in tokens and guest booking keys must not leave the phone in a backup
    predictiveBackGestureEnabled: false,
    ...(process.env.GOOGLE_SERVICES_JSON && { googleServicesFile: process.env.GOOGLE_SERVICES_JSON }),
    blockedPermissions: ['android.permission.RECORD_AUDIO', 'android.permission.CAMERA', 'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE', 'android.permission.SYSTEM_ALERT_WINDOW'],
    ...(site && { intentFilters: [{ action: 'VIEW', autoVerify: true, data: ['/services', '/articles'].map((pathPrefix) => ({ scheme: 'https', host: site, pathPrefix })), category: ['BROWSABLE', 'DEFAULT'] }] }),
  },
  web: { bundler: 'metro', output: 'single', favicon: './assets/icon.png' },
  plugins: [
    ['expo-router', { asyncRoutes: false }],
    'expo-font',
    ['expo-secure-store', { configureAndroidBackup: false, faceIDPermission: false }],
    'expo-localization',
    'expo-image',
    'expo-sharing',
    'expo-web-browser',
    ['expo-splash-screen', { image: './assets/splash.png', imageWidth: 150, backgroundColor: '#080a14' }],
    ['expo-notifications', { icon: './assets/notification.png', color: '#d6b36a', defaultChannel: 'bookings' }],
    ['expo-build-properties', { android: { usesCleartextTraffic: !release, enableMinifyInReleaseBuilds: true, enableShrinkResourcesInReleaseBuilds: true, extraProguardRules: '-keep class com.razorpay.** {*;}\n-dontwarn com.razorpay.**\n-keepattributes *Annotation*\n-keepclasseswithmembers class * { public void onPayment*(...); }\n-optimizations !method/inlining/*' } }],
    './plugins/with-release-signing',
  ],
  extra: { ...(project && { eas: { projectId: project } }) },
}
export default config
