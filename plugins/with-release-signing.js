const { withAppBuildGradle } = require('expo/config-plugins')

/**
 * Signs release builds with the owner's keystore when its four variables are set (GitHub Actions and local builds).
 * EAS Build injects its own signing and does not use this. Without a keystore a release build fails instead of quietly
 * using the public debug key, because an app signed that way can never be updated properly.
 */
const BLOCK = `
        release {
            def store = System.getenv("ANDROID_KEYSTORE_PATH")
            if (store) {
                storeFile file(store)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }`

module.exports = (config) => withAppBuildGradle(config, (c) => {
  let g = c.modResults.contents
  if (!g.includes('ANDROID_KEYSTORE_PATH')) {
    if (!/signingConfigs\s*\{/.test(g)) throw new Error('with-release-signing: signingConfigs block not found in app/build.gradle')
    g = g.replace(/signingConfigs\s*\{/, (m) => m + BLOCK)
    // Only the release build type is changed; debug keeps its own key.
    const before = g
    g = g.replace(/(buildTypes\s*\{[\s\S]*?\brelease\s*\{[\s\S]*?)signingConfig\s*=?\s*signingConfigs\.debug/, '$1signingConfig signingConfigs.release')
    if (g === before) throw new Error('with-release-signing: release signingConfig line not found in app/build.gradle')
  }
  c.modResults.contents = g
  return c
})
