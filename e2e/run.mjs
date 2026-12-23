// Critical journeys through the real app code, in a phone-sized browser, against the contract server. npm run e2e:build && npm run e2e
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { API, APP, call, launch, phone } from './web.mjs'
import { sign } from './mock-api.mjs'

const { browser, stop } = await launch()
const only = process.argv[2], results = []
mkdirSync(new URL('./shots', import.meta.url), { recursive: true })
/** Screens underneath stay in the page, so the match that a finger would really touch is the one to use. */
const label = async (p, l) => {
  for (let n = 0; n < 60; n++) {
    const all = await p.getByLabel(l, { exact: true }).all()
    for (const x of all.reverse()) if (await x.evaluate((e) => { if (e.closest('[inert]')) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }).catch(() => false)) return x
    await p.waitForTimeout(200)
  }
  throw new Error(`Nothing to press called "${l}"`)
}
const press = async (p, l) => { await (await label(p, l)).click({ timeout: 8000 }) }
const tab = async (p, l) => { await p.getByRole('tab').or(p.getByRole('link')).filter({ hasText: l, visible: true }).last().click() }
const type = async (p, l, v) => { await p.getByTestId(`field-${l}`).filter({ visible: true }).last().fill(v) }
const see = (p, t) => p.getByText(t).filter({ visible: true }).last().waitFor({ timeout: 12_000 })
async function birth(p, go, name = 'Asha') { await type(p, 'Name', name); await type(p, 'Day', '04'); await type(p, 'Month', '05'); await type(p, 'Year', '1992'); await type(p, 'Hour', '6'); await type(p, 'Minute', '30'); await type(p, 'Place of birth', 'Buxar'); await p.getByTestId('place-0').filter({ visible: true }).click(); await press(p, go) }
async function join(p, email) { await p.goto(`${APP}/auth`); await press(p, 'New account'); await type(p, 'Full name', 'Asha Verma'); await type(p, 'Email', email); await type(p, 'Password', 'sunrise-2026'); await press(p, 'Create account'); await see(p, 'Asha') }
async function toReview(p, slug = 'marriage-consultation') {
  await tab(p, 'Explore'); await see(p, 'Consultations'); await p.getByText('Marriage Consultation', { exact: true }).filter({ visible: true }).last().click(); await press(p, 'Book now')
  await see(p, 'Choose a time'); const times = p.getByTestId(/^chip-\d+:\d+/).filter({ visible: true }); await times.first().waitFor(); await times.first().click(); await press(p, 'Continue')
  await see(p, 'Birth details'); await birth(p, 'Continue'); await see(p, 'Contact and question')
}
const contact = async (p) => { await type(p, 'Full name', 'Asha Verma'); await type(p, 'Email', 'asha@example.com'); await type(p, 'Phone or WhatsApp', '+91 90000 00000'); await type(p, 'What do you want to ask?', 'When should I marry?'); await press(p, 'Continue'); await see(p, 'Check and confirm') }
const state = () => call('/__test/state')

async function test(name, run) {
  if (only && !name.includes(only)) return
  await call('/__test/reset', {})
  const p = await phone(browser, { settings: name.startsWith('First') ? { onboarded: false } : {} })
  try { await run(p); assert.deepEqual(p.problems, []); results.push(true); console.log(`ok    ${name}`) } catch (e) { results.push(false); await p.screenshot({ path: new URL(`./shots/fail-${results.length}.png`, import.meta.url).pathname }); console.log(`FAIL  ${name}\n      ${String(e.message).split('\n').slice(0, 14).join('\n      ')}\n      ${p.problems.join('\n      ')}`) }
  await p.context().close()
}

await test('First start: onboarding, Hindi, then home', async (p) => {
  await p.goto(APP); await see(p, 'Your sky, calculated'); await press(p, 'हिंदी'); await see(p, 'आपका आकाश, गणना से'); await press(p, 'English')
  await press(p, 'Next'); await p.waitForTimeout(700); await press(p, 'Next'); await p.waitForTimeout(700); await press(p, 'Get started'); await see(p, 'The sky right now'); await see(p, 'Today’s panchang')
  await p.reload(); await see(p, 'The sky right now')
})
await test('Kundli: from details to chart, planet, dasha', async (p) => {
  await p.goto(`${APP}/kundli`); await birth(p, 'Show my Kundli'); await see(p, 'Running dasha'); await p.screenshot({ path: new URL('./shots/chart.png', import.meta.url).pathname })
  await press(p, 'Navamsa (D9)'); await press(p, 'South'); await press(p, 'Planets'); await see(p, /House \d+:/); await press(p, 'Dasha'); await see(p, /now/)
})
await test('Guest books, pays, and finds the booking again', async (p) => {
  await p.goto(APP); await toReview(p); await contact(p)
  await type(p, 'Coupon code (optional)', 'nope'); await press(p, 'Apply'); await see(p, 'This coupon code is not valid')
  await type(p, 'Coupon code (optional)', 'TEST10'); await press(p, 'Apply'); await see(p, '₹1,349.10'); await press(p, 'Book and pay ₹1,349.10'); await see(p, 'Pay with UPI, card or netbanking')
  await press(p, 'Pay with UPI, card or netbanking'); await see(p, /installed app/) // Razorpay's own screen exists only in the phone build
  assert.equal((await call('/payment/create-order', { bookingId: 1, bookingToken: 'wrong' })).code, 'NOT_FOUND')
  await call('/__test/pay', { bookingId: 1 }); await press(p, 'Go to my bookings'); await see(p, 'Booked on this phone'); await see(p, 'Confirmed')
})
await test('Payment: the page believes only the server', async (p) => {
  await join(p, 'pay@example.com'); await toReview(p); await press(p, 'Continue').catch(() => {}); await type(p, 'Phone or WhatsApp', '+91 90000 00000'); await type(p, 'What do you want to ask?', 'When?'); await press(p, 'Continue'); await press(p, 'Book and pay ₹1,499'); await see(p, 'Pay with UPI, card or netbanking')
  const s = await state(), id = s.bookings[0].id; assert.equal(s.bookings.length, 1); assert.equal(s.bookings[0].paymentStatus, 'PENDING')
  const forged = await call('/payment/verify', { razorpayOrderId: 'order_1', razorpayPaymentId: 'pay_1', razorpaySignature: sign('order_9', 'pay_1') }); assert.equal(forged.code, 'BAD_REQUEST')
  await p.goto(`${APP}/pay/${id}?done=1&status=paid`); assert.equal((await state()).bookings[0].paymentStatus, 'PENDING')
})
await test('Lost answer: a booking that went through is found, not repeated', async (p) => {
  await join(p, 'lost@example.com'); await toReview(p); await type(p, 'Phone or WhatsApp', '+91 90000 00000'); await type(p, 'What do you want to ask?', 'When?'); await press(p, 'Continue'); await see(p, 'Check and confirm')
  await call('/__test/set', { dropNext: 'POST /bookings' }); await press(p, 'Book and pay ₹1,499'); await see(p, 'Pay with UPI, card or netbanking'); const s = await state(); assert.equal(s.bookings.length, 1); assert.equal(s.hits['POST /bookings'], 1)
})
await test('Slot taken meanwhile: explained, back to the times', async (p) => {
  await p.goto(APP); await toReview(p); await contact(p); await call('/__test/set', { bookings: Array.from({ length: 21 }, (_, i) => ({ id: 90 + i, bookingStatus: 'CONFIRMED', startsAt: new Date(Date.now() + (i - 1) * 864e5).toISOString(), endsAt: new Date(Date.now() + (i + 1) * 864e5).toISOString() })) })
  await press(p, 'Book and pay ₹1,499'); await see(p, 'Someone just took that time. Please choose another.'); await see(p, 'Choose a time')
})
await test('Back goes one step at a time and keeps what was typed', async (p) => {
  await p.goto(APP); await toReview(p); await type(p, 'Full name', 'Kept'); await p.getByTestId('back').filter({ visible: true }).last().click(); await see(p, 'Birth details'); await press(p, 'Continue'); assert.equal(await p.getByTestId('field-Full name').filter({ visible: true }).last().inputValue(), 'Kept')
})
await test('Expired access token renews in the background', async (p) => {
  await join(p, 'renew@example.com'); await tab(p, 'Profile'); await call('/__test/expire', {}); await press(p, 'Payments and receipts'); await see(p, 'No payments yet'); assert.equal((await state()).hits['POST /auth/mobile/refresh'], 1)
})
await test('Account: save a chart, change language, cancel a booking, ask for deletion', async (p) => {
  await join(p, 'me@example.com'); await tab(p, 'Kundli'); await birth(p, 'Show my Kundli', 'Ravi'); await press(p, 'Save to my account'); await see(p, 'Saved to your account')
  await p.getByTestId('back').filter({ visible: true }).last().click(); await tab(p, 'Home'); await see(p, /^Today from .* Moon$/)
  await tab(p, 'Profile'); await press(p, 'Birth details'); await see(p, 'Ravi'); await p.getByTestId('back').filter({ visible: true }).last().click()
  await press(p, 'Language and appearance'); await press(p, 'हिंदी'); await see(p, 'भाषा और रूप'); await press(p, 'English'); await p.getByTestId('back').filter({ visible: true }).last().click()
  await call('/__test/set', { bookings: [{ id: 7, user: 1, serviceName: 'Career Consultation', price: 999, discount: 0, paymentStatus: 'PAID', bookingStatus: 'CONFIRMED', createdAt: new Date().toISOString(), startsAt: new Date(Date.now() + 3 * 864e5).toISOString(), endsAt: new Date(Date.now() + 3 * 864e5 + 36e5).toISOString(), astrologerId: 1, astrologerName: 'Demo Astrologer' }] })
  await p.waitForTimeout(100); await tab(p, 'Home'); await tab(p, 'Bookings'); await p.reload(); await p.goto(`${APP}/auth`); await type(p, 'Email', 'me@example.com'); await type(p, 'Password', 'sunrise-2026'); await press(p, 'Sign in now'); await see(p, 'Your next consultation'); await tab(p, 'Bookings'); await press(p, 'Career Consultation, #7')
  await press(p, 'Cancel booking'); await press(p, 'Yes, cancel it'); await see(p, 'Booking cancelled'); assert.equal((await state()).bookings[0].bookingStatus, 'CANCELLED'); await p.getByTestId('back').filter({ visible: true }).last().click(); await tab(p, 'Profile')
  await press(p, 'Privacy and account'); await press(p, 'Delete my account'); await press(p, 'Yes, delete it'); await see(p, /Your request is with us/)
})
await test('Wrong password is explained', async (p) => { await p.goto(`${APP}/auth`); await type(p, 'Email', 'no@example.com'); await type(p, 'Password', 'whatever-1'); await press(p, 'Sign in now'); await see(p, 'Email or password is incorrect') })
await test('Matching, search, bookmark, contact form', async (p) => {
  await p.goto(`${APP}/match`); await birth(p, 'Continue', 'Ravi'); await see(p, 'Bride’s birth details'); await birth(p, 'Continue', 'Asha'); await see(p, 'of 36')
  await p.goto(`${APP}/articles`); await type(p, 'Search', 'venus'); await p.waitForTimeout(900); await p.getByText(/Venus-Saturn/).filter({ visible: true }).first().click(); await press(p, 'Bookmark'); await see(p, 'Saved')
  await p.goto(`${APP}/support`); await press(p, 'Send message'); await see(p, 'Enter a valid email'); await type(p, 'Name', 'Asha'); await type(p, 'Email', 'a@example.com'); await type(p, 'Message', 'Hello'); await press(p, 'Send message'); await see(p, /Message sent/); assert.equal((await state()).messages.length, 1)
})
await test('Unpublished and unknown pages', async (p) => { await p.goto(`${APP}/p/privacy`); await see(p, 'This page is not published yet'); await p.goto(`${APP}/nothing-here`); await see(p, 'This page does not exist') })
await test('Offline: saved services still show', async (p) => {
  await p.goto(`${APP}/explore`); await see(p, 'Career Consultation'); await p.waitForTimeout(2600); await p.context().route(`${API}/**`, (r) => r.abort()); await p.reload(); await see(p, 'Career Consultation'); p.problems.length = 0
})
await test('No sideways overflow on small phones, large text and tablets', async () => {
  for (const [width, height, lang] of [[320, 568, 'en'], [320, 568, 'hi'], [412, 915, 'hi'], [820, 1180, 'en']]) for (const path of ['/', '/explore', '/kundli', '/profile', '/services/foreign-settlement', '/sky', '/auth', '/support', '/account/settings', '/book/foreign-settlement']) {
    const q = await phone(browser, { width, height, scale: 1, settings: { lang } }); await q.goto(APP + path); await q.waitForTimeout(1300)
    const out = await q.evaluate((w) => [...document.querySelectorAll('div,input,svg')].filter((e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.right <= w + 1) return false; for (let a = e.parentElement; a; a = a.parentElement) if (['auto', 'scroll'].includes(getComputedStyle(a).overflowX) && a.scrollWidth > a.clientWidth + 1) return false; return true }).slice(0, 3).map((e) => e.textContent.slice(0, 40)), width)
    assert.deepEqual(out, [], `${path} at ${width} ${lang}`); await q.context().close()
  }
})
await stop()
console.log(`\n${results.filter(Boolean).length} of ${results.length} journeys passed`)
process.exit(results.every(Boolean) ? 0 : 1)
