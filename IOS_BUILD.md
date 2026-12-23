# iPhone build

An iPhone cannot install a file from WhatsApp the way Android can. People get the app from **TestFlight** (testing) or the **App Store**, and both need Apple's approval of your account.

## What you need to provide
1. **Apple Developer Program**, yearly fee, at https://developer.apple.com/programs. Use the business's own Apple Account with two-factor sign-in. An organisation also needs a D-U-N-S number.
2. An **Expo account** (free), to build without a Mac.
3. Sign in yourself when `eas` asks. Never share these passwords.

## Check that it compiles (no accounts)
GitHub > Actions > **iOS check**. It builds the app and opens it in the simulator. The result cannot be put on an iPhone.

## Build and send to TestFlight
```
eas login && eas init                       # and the variables from ANDROID_BUILD.md, part B
eas build -p ios --profile production       # sign in to Apple when asked; EAS makes the certificate and profile
eas submit -p ios --profile production      # uploads to App Store Connect
```
Say yes when EAS offers to set up push notifications: it creates the APNs key.

In App Store Connect create the app first: name consultASTRO, bundle ID `com.consultastro.app`, SKU `consultastro-ios`. Then TestFlight > Internal testing for your own team, at once. External testing gives you a **public link to share**, after a short Beta App Review.

## Already configured
Bundle ID, icons, splash, iPad layout, universal links (when `EXPO_PUBLIC_SITE_URL` is set), notification entitlement, privacy manifest, no-tracking, export compliance (`ITSAppUsesNonExemptEncryption = false`, as only standard https is used), and no camera, photo or location permission.

## Universal links
For links to your website to open the app, the site must serve `/.well-known/apple-app-site-association` (needs your Team ID) and `/.well-known/assetlinks.json` (needs the SHA-256 in `signature.txt` from the Android build, or Play Console > App integrity). Templates are in `store/well-known`. Put them in the website's `public/.well-known` folder.

`vercel.json` rewrites every address to `index.html`, but real files in `public` are served first, so no change is needed there.
