# Google Play

## You need
- A Play Console account: one-time fee, identity check by Google.
- **A personal account made after 13 November 2023 must first run a closed test: at least 12 people opted in for 14 days without a break.** Then you apply for production. Organisation accounts are exempt. https://support.google.com/googleplay/android-developer/answer/14151465
- A **published** privacy policy. Yours is still a draft with [brackets] to fill in: Admin > Content > Pages > privacy.

## Steps
1. Create app: consultASTRO, English (India), App, Free.
2. Testing > Closed testing: upload the `.aab` signed with your release key. Accept Play App Signing.
3. Fill in the listing and the forms below. Add your testers and send them the opt-in link.
4. After 14 days: apply for production access.

## Listing
**App name:** consultASTRO
**Short description (80):** Free Kundli, today's panchang, and one-to-one consultations with an astrologer.
**Category:** Lifestyle. **Contact:** your support email, website.
**Graphics:** `store/play-icon-512.png`, `store/play-feature-graphic.png`, `store/play-phone-en`, `store/play-phone-hi`, `store/play-tablet-en`. The prices in them are your current defaults. If you change prices, run `npm run e2e:build && npm run shots` after editing `e2e/mock-api.mjs`.

**Full description:**
> See the sky as it is this minute, make your Kundli free, and book time with an astrologer.
>
> YOUR KUNDLI
> • Birth chart, Navamsa and other divisional charts, in North, South or East Indian style
> • Planetary positions, nakshatra, and Vimshottari dasha down to the smaller periods
> • 36-point matching for two charts
> • Share your chart as a PDF
>
> TODAY
> • Tithi, nakshatra, yoga and karana for this moment
> • Where each graha stands now, and the house it is passing through for you
>
> TALK TO AN ASTROLOGER
> • Choose the subject: career, marriage, education, business and more
> • Pick a free time and pay by UPI, card or netbanking
> • Change or cancel your booking, and find your receipts
>
> In English and Hindi. No advertising. The same account works on our website.
>
> Astrology is a tradition of belief. Nothing in this app is medical, legal or financial advice.

**Release notes 1.0.0:** First release: free Kundli and matching, today's panchang, consultation booking, articles, English and Hindi.

## Data safety (what the code does; you make the declaration)
| Data | Collected | Purpose | Optional |
|---|---|---|---|
| Name, email, phone | Yes | Account, app function | Phone optional for an account |
| Other personal info (birth date, time, place) | Yes | App function | Yes |
| Purchase history | Yes | App function | Yes |
| Other user content (questions, messages) | Yes | App function, support | Yes |
| Crash logs | Yes | Diagnostics | No |
| Device ID (push address) | Yes, if notifications are on | App function | Yes |

Encrypted in transit: yes. People can ask for deletion: yes, in the app under Profile > Privacy and account. Not sold, not used for ads. Payment details go straight to Razorpay or Stripe. If AI is on, the question and chart go to your AI provider as a service provider: name it in your privacy policy. Google also asks for a **web address** for account deletion: use a page that explains Profile > Delete my account.

## Other forms
Ads: no. Target age: 18 and over. Content rating: answer the questionnaire truthfully (no violence, no gambling). App access: give reviewers a customer account you create for them.

## Payments
Google Play requires its own billing for digital goods. Physical services are outside it. The app therefore sells only **live one-to-one consultations** through Razorpay or Stripe, and shows services marked `REPORT` without a way to buy. Google's page does not name astrology calls, so this is a reading of the rule, not a promise. Ask Play support before launch if you want certainty: https://support.google.com/googleplay/android-developer/answer/10281818
