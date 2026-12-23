# Status, 23 December 2026

| Phase | State |
|---|---|
| 1 Inspect website and backend | Done. Built on `feat/platform-v2` in both repositories. |
| 2 Expo project, design system | Done |
| 3 Navigation, onboarding | Done |
| 4 Home, services, articles | Done |
| 5 Bookings, payments | Done in code. **Razorpay's window has not been opened on a phone yet.** |
| 6 Kundli and astrology | Done. Daily horoscope, sunrise, Rahu Kaal: pending, no source in the backend. |
| 7 Profile, notifications | Done in code. Push needs Firebase and an Expo project. |
| 8 Backend integration | App side done. Backend additions written, **not compiled or tested yet**. |
| 9 Polish, performance | Done in a browser at phone and tablet sizes. Not measured on a phone. |
| 10 Test on Android and iOS | Pipelines ready, **not run yet** |
| 11 APK and AAB | **Not built yet.** Pipeline ready. Needs the live backend address. |
| 12 iOS build | **Not built yet.** Needs an Apple Developer membership. |
| 13 Store submissions | Texts, graphics and screenshots ready. Accounts, forms and submission are yours. |

## Checked
- Types, lint, 39 unit and component tests, 14 end-to-end journeys against a stand-in that follows the v2 contract
- The production JavaScript compiles for Android and iOS with Hermes
- The generated Android project: package name, release signing, permissions, https only, no backup, Razorpay linked
- Website change: lint, 11 tests, build

## Not checked
- Anything against your real backend, database or payment keys
- The native Android and iOS compile, because Google's and Apple's tools were not reachable

## Next, in order
1. Pull request with `backend-changes.patch` onto v2. Wait for CI to pass.
2. Deploy v2 (its DEPLOYMENT.md). Publish the privacy policy and terms.
3. Put this folder on GitHub and run **Android build** with `test`.
4. Work through the hand checks in ANDROID_BUILD.md.
5. Make the release key, build `release`, share the APK.
6. Google Play closed test. Decide about Apple.
