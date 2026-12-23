# Apple App Store

## Read this first: Apple often refuses astrology apps
Guideline **4.3(b)** names fortune telling as a crowded category, and accepts new apps only when they offer something meaningfully different. Developers report repeated refusals, including for a consultation app:
- https://developer.apple.com/forums/thread/852875
- https://developer.apple.com/forums/thread/849390

Repeated submissions of a refused app can put the account at risk, so do not resubmit unchanged. Before paying for the yearly membership, decide whether the iPhone audience is worth that risk. The website works on iPhones meanwhile, and TestFlight can test interest first (its external testing is reviewed too).

What helps your case, all true of this app: a real person behind every booking, an ephemeris checked against Swiss Ephemeris, no invented daily predictions, no coins or chat-by-the-minute, no ads. Lead with **booking consultations**, not with readings.

## Listing
**Name:** consultASTRO
**Subtitle (30):** Book a Jyotish consultation
**Category:** Lifestyle. **Age rating:** answer Apple's questionnaire truthfully.
**Keywords (100):** jyotish,kundli,vedic,consultation,panchang,nakshatra,dasha,navamsa,birth chart,hindi,pandit
**Promotional text:** Pick a subject, choose a time, and talk it through with an astrologer who already has your chart.
**Description:** the Google Play text, with the section TALK TO AN ASTROLOGER moved to the top.
**Screenshots:** `store/iphone-6.9-en`, `store/iphone-6.9-hi`, `store/ipad-13-en`
**Support and privacy addresses:** your website's contact and privacy pages, published.

## App Privacy
Linked to the person, not used for tracking: name, email, phone, purchase history, other user content (birth details, questions), device ID (push). Not linked: crash data. Tracking: none.

## Payments
Guideline 3.1.3(d) lets **real-time one-to-one** services use payments outside Apple's. Apple says services answered later by message do not count. So the app sells only live consultations, and written reports have no price button. Keep it that way in Admin: a service sold in the app must be a live call.

## Notes for the reviewer
> consultASTRO books live one-to-one consultations with our astrologers, held by phone or video at the booked time (guideline 3.1.3(d)). Payment is through Razorpay for these live services only. Written reports are not sold in the app.
> Test account: [create a customer for them]. Suggested path: Explore > Career Consultation > Book now. The payment screen is in test mode: [say how].
> Account deletion: Profile > Privacy and account > Delete my account.
> Charts are calculated by our own ephemeris engine. AI explanations are labelled as AI.

Correct anything here that is not how you work, for example how the call takes place.

## Steps
1. Build and upload: IOS_BUILD.md. 2. Test with TestFlight. 3. Fill in the listing. 4. Submit for review. 5. If refused, reply in App Store Connect with the points above before changing the app.
