# Android build

**Three kinds of build.** `demo` needs no server: sample bookings and payments inside the app, a DEMO strip on every screen, installed as a separate app. `test` and `release` use your live server.

## A. GitHub Actions (free for public repositories, no Expo account)
1. Put this folder in its own GitHub repository, for example `consultastro-mobile`.
2. Settings > Secrets and variables > Actions > **Variables**: add `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SITE_URL`.
3. Actions > **Android build** > Run workflow > signing: `test`.
4. When it is green, open the run and download `consultASTRO-android-test`. The zip holds the APK, the AAB, checksums and version details.

It stops early if the server does not answer, and offers the APK only after installing and opening it on Android 14. The `smoke-test` download has the screens it saw.

### Your release key (once)
A `test` APK is signed with a key that is thrown away. For customers and Google Play make your own. On your PC, with any JDK:
```
keytool -genkeypair -v -keystore consultastro.jks -alias consultastro -keyalg RSA -keysize 4096 -validity 10000
```
**Keep this file and its password in two safe places. Never commit or send it.** If you lose it, people who installed the APK can never update it.

Turn it into text in PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("consultastro.jks")) | Set-Clipboard`

Add four repository **Secrets**: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Run the workflow with signing `release`.

Anyone with a GitHub account can download the results of a public repository. Use a private repository if you do not want that.

## B. Expo EAS
```
npm install -g eas-cli
eas login
eas init                                   # note the project id
eas env:create --environment production --name EXPO_PUBLIC_API_URL --value https://your-backend --visibility plaintext
eas env:create --environment production --name EXPO_PUBLIC_SITE_URL --value https://your-site --visibility plaintext
eas env:create --environment production --name EAS_PROJECT_ID --value <project id> --visibility plaintext
eas build -p android --profile production-apk    # APK to share
eas build -p android --profile production        # AAB for Google Play
```
Use the same names with `--environment preview` for the `preview` profile. EAS makes and keeps the signing key. **Choose A or B and stay with it**: an app signed with one key cannot update an app signed with the other. `eas credentials` can import or export the key if you change your mind.

## Push notifications
1. Create a Firebase project, add an Android app `com.consultastro.app`, and download `google-services.json`.
2. A: save it as text (as above) in the secret `GOOGLE_SERVICES_JSON_BASE64`, and add the variable `EAS_PROJECT_ID`. B: add it as an EAS file variable `GOOGLE_SERVICES_JSON`.
3. In Firebase: Project settings > Service accounts > generate a key. Upload it with `eas credentials` > Android > Push Notifications (FCM V1). Expo's push service needs it in both cases.

Without this the app works, and reminders set on the phone still work. Messages from the server do not arrive.

## Send the APK to someone
1. Send the `.apk` on WhatsApp **as a document**.
2. They tap it. Android asks to allow installs from WhatsApp: Settings > Allow from this source > back > Install.
3. Play Protect may warn about an unknown app: More details > Install anyway.

Needs Android 7 or newer. A newer APK with the same key installs over the old one and keeps the sign-in.

**Android's rules are changing.** Google is extending developer verification to the whole world from January 2027, for APKs shared outside Google Play too. No date for India had been published when this was written (23 December 2026). Installing an APK from an unverified developer becomes slower, with a waiting period. Verify yourself early in Google's Android Developer Console and register `com.consultastro.app` with your release key. Google Play accounts verify in Play Console. Current details: https://developer.android.com/developer-verification

## Versions
Change `version` in `app.config.ts` and `package.json` (1.0.0 now). The build number rises by itself: the run number on GitHub, automatic on EAS.

## Check by hand on a real phone before customers get it
- [ ] Create an account, close the app fully, open it: still signed in
- [ ] Book with Razorpay **test** keys: pay by UPI, pay by card, cancel the window, and let one payment fail
- [ ] Pay, then switch off the internet before returning: the booking is confirmed after a moment online
- [ ] Refund it in Admin: the app shows it
- [ ] Allow notifications, cancel a booking in Admin: a message arrives, and tapping it opens Bookings
- [ ] Reminder an hour before a booked time
- [ ] Share a Kundli PDF in Hindi
- [ ] Open a service link from WhatsApp
- [ ] Largest text size, and TalkBack through one booking
