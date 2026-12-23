# API

Base: `{EXPO_PUBLIC_API_URL}/api/v1`. Errors are `{code, message, fields}`, and the app shows `message` as written.

| Screen | Calls |
|---|---|
| Start, home | `GET public/site, services, public/astrologers, public/articles, kundli/transits, me/bookings, me/birth-profiles, me/notifications` |
| Booking | `GET public/slots, public/coupon` · `POST bookings` · `POST me/bookings/{id}/cancel, reschedule` |
| Payment | `GET payment/methods` · `POST payment/create-order, verify, status` · `GET me/payments` |
| Kundli | `GET public/places` · `POST kundli/calculate, kundli/match` · `GET/POST/DELETE me/birth-profiles` |
| Reports, AI | `GET/DELETE me/reports, me/conversations` · `POST ai/report, ai/ask` |
| Account | `PUT auth/me` · `POST auth/password, forgot-password` · `GET/DELETE auth/sessions` · `POST/DELETE me/deletion-request` |
| Support | `POST public/contact` |

## What was added to the backend
`backend-changes.patch`, on top of `feat/platform-v2`. Existing endpoints and the website are unchanged.

| Addition | Why |
|---|---|
| `POST auth/mobile/register, login, refresh, logout` | The website signs in with an HttpOnly cookie. A phone keeps the token in its keystore instead. These never read or set cookies, so a script on the website cannot use them to read a customer's token. Customers only. |
| `POST/DELETE me/devices` | Where to send push messages |
| `GET me/notifications` | The list behind the bell |
| `POST admin/announcements`, `GET admin/announcements/audience` | Announcements, with a panel in the dashboard (`website-changes.patch`) |
| `POST public/app-error` | Crash reports go to your own server log. No personal data. |
| Migration `V6__mobile_app.sql` | One new table (`push_devices`), one index, eight message templates you can edit in Admin > Notifications |

Two tests were added to `PlatformIT`. **They have not been run yet**: this code was written where Maven could not download Spring. Your repository's CI runs on pull requests, so open one and let it pass before you deploy.

Apply it:
```
cd consultastro-backend
git checkout feat/platform-v2 && git checkout -b feat/mobile-api
git apply --index path/to/backend-changes.patch && git commit -m "feat: mobile app support"
```
Do the same in `consultastro-frontend` with `website-changes.patch`.

## What the admin changes, the app shows
Services, prices, offers, banners, articles, FAQs, contact details, availability, booking status, maintenance notice, and the AI, Kundli, matching and booking switches. It refreshes when a screen opens after a minute, when the app returns to the front, and on pull to refresh.

Service and article texts have one language in the database, so they stay in the language you wrote them in when the app is in Hindi.
