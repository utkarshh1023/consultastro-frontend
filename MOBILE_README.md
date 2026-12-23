# consultASTRO mobile

One React Native (Expo SDK 58, TypeScript) app for Android and iPhone. It uses the same backend, accounts, prices, bookings and articles as the website. It has no content or database of its own.

**It needs the v2 backend** (`feat/platform-v2`) plus the additions in `backend-changes.patch`. It does not work with the old `main` backend.

## Run it on your computer
1. Install Node 22. Then `npm install`
2. Copy `.env.example` to `.env`. Set `EXPO_PUBLIC_API_URL` to your backend. For a backend on your own PC use its Wi-Fi address, for example `http://192.168.1.5:8080`.
3. `npm start`, then open it in a development build (`npx expo run:android` with Android Studio, or `eas build --profile development`). Expo Go shows most screens but has no Razorpay and no push.

No backend at hand? `npm run mock` starts a stand-in on `http://localhost:8099`.

## Settings
| Name | Where | What |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | all builds | The backend's https address. A release build refuses to start without it. |
| `EXPO_PUBLIC_SITE_URL` | all builds | The website: shared links, password reset, universal links |
| `EAS_PROJECT_ID` | push, EAS | Printed by `eas init` |
| `GOOGLE_SERVICES_JSON` | Android push | Path to the Firebase file |
| `ANDROID_KEYSTORE_PATH`, `_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` | Android release outside EAS | Your signing key |

Everything named `EXPO_PUBLIC_` can be read by anyone who has the app. Never put a secret there.

## Tests
| Command | Covers |
|---|---|
| `npm run check` | Types, lint, 39 unit and component tests |
| `npm run e2e:build && npm run e2e` | 14 journeys through the real app in a phone-sized browser: booking, payment status, lost connection, session renewal, Hindi, offline, layouts from 320 px to tablet |
| GitHub: Android build | Installs the finished APK on Android 14, opens it, reopens it, opens a link |
| GitHub: iOS check | Compiles and opens the iPhone app in the simulator |

The browser run cannot show Razorpay's window, push messages or the phone's own share sheet. Check those by hand: the list is in ANDROID_BUILD.md.

More: MOBILE_ARCHITECTURE, MOBILE_API_INTEGRATION, ANDROID_BUILD, IOS_BUILD, PLAY_STORE_RELEASE, APP_STORE_RELEASE, MOBILE_PROJECT_STATUS.
