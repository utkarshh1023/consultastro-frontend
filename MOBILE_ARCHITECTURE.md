# Architecture

| Folder | Holds |
|---|---|
| `src/app` | Screens. The file name is the route (Expo Router). |
| `src/lib` | Server access, session, payments, push, links, forms, PDFs |
| `src/astro` | Drawings of charts and sky, names of signs and planets, panchang names |
| `src/ui` | Design system: `theme.ts` (colours, fonts), `kit.tsx` (buttons, fields, sheets, toasts) |
| `e2e` | Contract server, browser journeys, store screenshots |
| `plugins` | Release signing for builds outside EAS |

## Decisions
- **State.** TanStack Query holds everything from the server. Zustand holds preferences and the session. Only public content (services, articles) is saved to disk for offline use.
- **Session.** The access token (15 minutes) lives in memory. The refresh token is in Android Keystore or iOS Keychain and changes at every renewal. Requests that expire together share one renewal. Being offline never signs anyone out. Android backups are off, so tokens cannot leave the phone that way.
- **Bookings are never repeated automatically.** If the answer is lost, or the network sent the request twice, the app looks for the new booking in the customer's list before saying anything.
- **Payments.** The app opens Razorpay's own screen, or Stripe's page in the system browser. Card details never pass through it. What the app shows afterwards comes only from `payment/status`.
- **Links from outside** pass an allow list in `lib/links.ts`. Payment, security and account pages cannot be opened by a link.
- **Astrology.** Positions, charts, dashas and matching come from your backend's engine. The app only names and draws them. Tithi, nakshatra, yoga and karana follow from the Sun and Moon longitudes the server returns.
- **Articles** are drawn as native text from the editor's HTML. There is no WebView in the app's own code. Razorpay's SDK uses one inside its checkout.

## Different from the first specification
| Asked for | What was done, and why |
|---|---|
| Daily horoscope | No source exists in the backend, and the website says it does not publish one. The home screen shows real transits from the person's Moon sign and says the written horoscope is not available. |
| Sunrise, Rahu Kaal, muhurta | Not in the engine, so marked as not available. |
| Expo Image Picker | Left out. The backend has no picture upload for customers, and an unused photo permission causes store questions. |
| NativeWind | A small design system instead, sharing the website's colours and fonts. |
| Service benefits | There is no such field. The service's long text (`details`) is shown, plus the houses the subject belongs to. |
| Stripe | Works when configured. After paying, the browser page shows your website; closing it returns to the app, which checks the payment. |
