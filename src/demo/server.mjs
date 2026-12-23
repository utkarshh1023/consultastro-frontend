// The v2 backend's contract and rules, kept in memory. Two uses: the test server in e2e/, and the clearly labelled demo build.
// It is never part of a real release: see DEMO in lib/config.ts. Planet positions and matching are truly calculated.
import { Body, GeoVector, MakeTime, Rotation_EQJ_ECT, RotateVector, SiderealTime } from 'astronomy-engine'

/** tools: { content, cities, sha, hmac, token } */
export function createServer({ content, cities, sha, hmac, token }) {
const wrap = (d) => ((d % 360) + 360) % 360, STAR = 360 / 27
const NAMES = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'], LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const DASHA = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'], YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17], EXALTED = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 }

const ayan = (d) => { const T = (d.getTime() / 864e5 - 10957.5) / 36525; return 23.857092 + (5028.796195 * T + 1.1054348 * T * T) / 3600 }
function longitudes(date) {
  const t = MakeTime(date), rot = Rotation_EQJ_ECT(t), a = ayan(date), T = t.tt / 36525, node = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T
  const lon = (b) => { const v = RotateVector(rot, GeoVector(b, t, true)); return (Math.atan2(v.y, v.x) * 180) / Math.PI }
  return NAMES.map((n) => wrap((n === 'Rahu' ? node : n === 'Ketu' ? node + 180 : lon(Body[n])) - a))
}
const point = (l) => { const n = Math.min(26, Math.floor(l / STAR)); return { longitude: l, sign: Math.floor(l / 30), degree: l % 30, nakshatra: n, pada: Math.min(4, Math.floor((l - n * STAR) / (STAR / 4)) + 1) } }
function positions(date, first) {
  const now = longitudes(date), next = longitudes(new Date(+date + 36e5)), sun = now[0], ORB = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 }
  return NAMES.map((name, i) => { const p = point(now[i]), speed = (((next[i] - now[i] + 540) % 360) - 180) * 24, off = Math.abs(((now[i] - sun + 540) % 360) - 180), ex = EXALTED[name]
    return { name, ...p, nakshatraLord: DASHA[p.nakshatra % 9], house: ((p.sign - first + 12) % 12) + 1, signLord: LORDS[p.sign], speed, retrograde: speed < 0, combust: off <= (ORB[name] ?? -1), dignity: ex === undefined ? '' : ex === p.sign ? 'EXALTED' : (ex + 6) % 12 === p.sign ? 'DEBILITATED' : LORDS[p.sign] === name ? 'OWN' : '' } })
}
const varga = (n, l) => { const s = Math.floor(l / 30), k = Math.min(n - 1, Math.floor(((l % 30) * n) / 30)), odd = s % 2 === 0; return n === 1 ? s : n === 7 ? (s + (odd ? 0 : 6) + k) % 12 : n === 9 ? ([0, 9, 6, 3][s % 4] + k) % 12 : n === 10 ? (s + (odd ? 0 : 8) + k) % 12 : (s + k) % 12 }
const iso = (ms) => new Date(Math.floor(ms / 1000) * 1000).toISOString().replace('.000', '')
const period = (l, start, ms, depth) => { let at = start; return { lord: DASHA[l], start: iso(start), end: iso(start + ms), sub: depth > 1 ? YEARS.map((_, i) => { const k = (l + i) % 9, len = (ms * YEARS[k]) / 120, p = period(k, at, len, depth - 1); at += len; return p }) : [] } }
function offset(zone, local) { const guess = Date.parse(`${local}:00Z`), p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(guess).map((x) => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - guess }
function chart(b) {
  const shift = offset(b.timezone, `${b.date}T${b.time.slice(0, 5)}`), at = new Date(Date.parse(`${b.date}T${b.time.slice(0, 5)}:00Z`) - shift), r = (d) => (d * Math.PI) / 180
  const ramc = r(SiderealTime(at) * 15 + b.longitude), e = r(23.4366), asc = wrap((Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(e) + Math.tan(r(b.latitude)) * Math.sin(e))) * 180) / Math.PI - ayan(at))
  const lagna = point(asc), planets = positions(at, lagna.sign), moon = planets[1], first = moon.nakshatra % 9, Y = 365.25 * 864e5
  let t = +at - ((moon.longitude - moon.nakshatra * STAR) / STAR) * YEARS[first] * Y
  const dashas = YEARS.map((_, i) => { const l = (first + i) % 9, p = period(l, t, YEARS[l] * Y, 3); t += YEARS[l] * Y; return p }), now = Date.now(), current = []
  for (let list = dashas; list?.length;) { const p = list.find((x) => Date.parse(x.start) <= now && now < Date.parse(x.end)); if (!p) break; current.push({ ...p, sub: [] }); list = p.sub }
  const mm = Math.abs(shift / 6e4), bad = [1, 4, 7, 8, 12], mars = planets[2]
  return { engineVersion: 'demo', ayanamsaName: 'LAHIRI', ayanamsa: ayan(at), birthUtc: at.toISOString(), utcOffset: shift ? `${shift < 0 ? '-' : '+'}${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}` : 'Z', timezone: b.timezone, latitude: b.latitude, longitude: b.longitude, notes: [], lagna, planets,
    houses: Array.from({ length: 12 }, (_, h) => { const s = (lagna.sign + h) % 12; return { number: h + 1, sign: s, lord: LORDS[s], lordHouse: planets.find((p) => p.name === LORDS[s]).house, occupants: planets.filter((p) => p.house === h + 1).map((p) => p.name) } }), aspects: [],
    vargas: Object.fromEntries([1, 7, 9, 10, 12].map((n) => [`D${n}`, { lagna: varga(n, asc), planets: Object.fromEntries(planets.map((p) => [p.name, varga(n, p.longitude)])) }])), dashas, currentDasha: current, manglik: { fromLagna: bad.includes(mars.house), fromMoon: bad.includes(((mars.sign - moon.sign + 12) % 12) + 1) } }
}

// Ashtakoota matching, the same tables and rules as the backend's engine.
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4], VASHYA = [[2, 1, 1, 0.5, 1], [1, 2, 0.5, 0, 1], [1, 0.5, 2, 1, 1], [0, 0, 0, 2, 0], [1, 1, 1, 0, 2]], YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1]
const YONI_POINTS = [ [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1], [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0], [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1], [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2], [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1], [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1], [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2], [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1], [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1], [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1], [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1], [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2], [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2], [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4]]
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0], GANA_POINTS = [[6, 6, 0], [5, 6, 0], [1, 0, 6]], NADI = [0, 1, 2, 2, 1, 0]
const FRIENDS = { Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'], Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'] }
const ENEMIES = { Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'], Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'] }
const relation = (a, b) => (FRIENDS[a].includes(b) ? 2 : ENEMIES[a].includes(b) ? -1 : 1), tara = (from, to) => ([3, 5, 7].includes((((to - from + 27) % 27) + 1) % 9) ? 0 : 1.5)
const vashya = (p) => { const first = p.degree < 15; return [0, 0, 1, 2, 3, 1, 1, 4, first ? 1 : 0, first ? 0 : 2, 1, 2][p.sign] }
function match(groom, bride) {
  const g = groom.planets[1], b = bride.planets[1], gs = g.nakshatra, bs = b.nakshatra, A = LORDS[g.sign], B = LORDS[b.sign], sum = A === B ? 4 : relation(A, B) + relation(B, A)
  const kootas = [['Varna', VARNA[g.sign] >= VARNA[b.sign] ? 1 : 0, 1], ['Vashya', VASHYA[vashya(g)][vashya(b)], 2], ['Tara', tara(bs, gs) + tara(gs, bs), 3], ['Yoni', YONI_POINTS[YONI[gs]][YONI[bs]], 4], ['Graha Maitri', { 4: 5, 3: 4, 2: 3, 1: 1, 0: 0.5 }[sum] ?? 0, 5], ['Gana', GANA_POINTS[GANA[gs]][GANA[bs]], 6], ['Bhakoot', [1, 11, 4, 8, 5, 7].includes((b.sign - g.sign + 12) % 12) ? 0 : 7, 7], ['Nadi', NADI[gs % 6] === NADI[bs % 6] ? 0 : 8, 8]].map(([name, points, max]) => ({ name, points, max }))
  return { total: kootas.reduce((n, k) => n + k.points, 0), max: 36, kootas, groomManglik: groom.manglik.fromLagna, brideManglik: bride.manglik.fromLagna }
}

const svc = (id, slug, title, description, category, price, duration, more = {}) => ({ id, slug, title, description, details: null, category, listPrice: price, price, listPriceUsd: null, priceUsd: null, discountPercent: 0, duration, imageUrl: null, deliveryType: 'LIVE', featured: true, sortOrder: id, active: true, version: 0, ...more })
const fresh = () => ({
  services: [svc(1, 'career-consultation', 'Career Consultation', 'Get detailed career guidance based on your horoscope.', 'Career', 999, 60), svc(2, 'marriage-consultation', 'Marriage Consultation', 'Marriage timing, compatibility and relationship guidance.', 'Relationships', 1499, 60), svc(3, 'business-consultation', 'Business Consultation', 'Business growth and financial stability guidance.', 'Finance', 1999, 60), svc(4, 'health-consultation', 'Health Consultation', 'Health related astrology consultation. This is not medical advice.', 'Wellbeing', 799, 45), svc(5, 'education-consultation', 'Education Consultation', 'Education and competitive exam guidance.', 'Education', 899, 45), svc(6, 'foreign-settlement', 'Foreign Settlement Consultation', 'Foreign travel, work visa and settlement guidance.', 'Career', 2499, 60)],
  people: [{ id: 1, name: 'Demo Astrologer', bio: null, languages: 'Hindi, English', specialities: null, experienceYears: null, photoUrl: null, timezone: 'Asia/Kolkata', bookable: 1 }],
  site: { site: { brand: 'consultASTRO', email: 'help@example.com', phone: '', whatsapp: '+91 00000 00000', address: '', social: {}, bookingPolicy: '', refundPolicy: '', maintenance: false, maintenanceMessage: '', flags: { ai: true, kundli: true, matching: true, booking: true } }, homepage: { banner: { enabled: false }, banners: [], faq: [{ q: 'How do we talk?', a: 'Your astrologer contacts you at the time you booked.' }] }, seo: {}, astrology: { defaultAyanamsa: 'LAHIRI', ayanamsas: ['LAHIRI'], chartStyles: ['north', 'south', 'east'], vargas: ['D1', 'D9', 'D10', 'D7', 'D12'] } },
  users: [], sessions: new Map(), access: new Map(), bookings: [], payments: [], profiles: [], reports: [], talks: [], devices: [], notices: [], errors: [], messages: [], hits: {}, dropNext: null, lifetime: 9e5,
})
let db = fresh()
class Oops extends Error { constructor(status, code, message, fields = {}) { super(message); Object.assign(this, { status, code, fields }) } }
const bad = (m, f) => new Oops(400, 'BAD_REQUEST', m, f), missing = (w) => new Oops(404, 'NOT_FOUND', `${w} was not found`), conflict = (m) => new Oops(409, 'CONFLICT', m)
const view = ({ password, ...u }) => u, notice = (user, code, subject, body, bookingId) => { if (user) db.notices.unshift({ id: db.notices.length + 1, user, code, subject, body, bookingId, createdAt: new Date().toISOString() }) }
function open(u, sid = token().slice(0, 36)) { const refresh = token(), access = token(); db.sessions.set(sid, { user: u.id, hash: sha(refresh), old: db.sessions.get(sid)?.hash, at: Date.now() }); db.access.set(access, { sid, until: Date.now() + db.lifetime }); return { accessToken: access, refreshToken: `${sid}.${refresh}`, user: view(u) } }
const card = (c, i) => ({ id: i + 1, slug: c.slug, title: c.title, excerpt: c.excerpt, coverUrl: null, category: c.category ?? null, tags: c.tags ?? null, author: null, featured: 0, publishedAt: '2026-12-22T06:00:00Z', readMinutes: Math.max(1, Math.ceil(c.body.split(' ').length / 200)) })
const live = (type) => content.map((c, i) => ({ c, i })).filter(({ c }) => c.type === type && c.status === 'PUBLISHED')
const slots = (date, minutes) => { const out = [], from = Date.parse(`${date}T10:00:00+05:30`), end = Date.parse(`${date}T19:00:00+05:30`); for (let t = from; t + minutes * 6e4 <= end; t += 18e5) if (t > Date.now() + 72e5 && !db.bookings.some((b) => b.startsAt && ['PENDING', 'CONFIRMED'].includes(b.bookingStatus) && Date.parse(b.startsAt) < t + minutes * 6e4 && Date.parse(b.endsAt) > t)) out.push(iso(t)); return out }
const need = (b, ...keys) => { const f = {}; for (const k of keys) if (b[k] === undefined || b[k] === null || b[k] === '') f[k] = 'must not be blank'; if (Object.keys(f).length) throw new Oops(400, 'VALIDATION', 'Please check the highlighted fields', f) }
const own = (b, me) => { const x = db.bookings.find((k) => k.id === b.bookingId); if (!x || !((me && x.user === me.id) || (b.bookingToken && sha(b.bookingToken) === x.access))) throw missing('This booking'); return x }
const paid = (p) => { if (p.status === 'SUCCESS') return; Object.assign(p, { status: 'SUCCESS', paidAt: new Date().toISOString() }); const b = db.bookings.find((x) => x.id === p.bookingId); Object.assign(b, { paymentStatus: 'PAID', bookingStatus: 'CONFIRMED' }); notice(b.user, 'PAYMENT_CONFIRMED', 'Your booking is confirmed', `Payment received for ${b.serviceName}.`, b.id) }

const routes = [
  ['GET', '/public/health', () => ({ status: 'ok' })], ['GET', '/public/site', () => db.site], ['GET', '/services', () => db.services], ['GET', '/public/astrologers', () => db.people],
  ['GET', '/public/articles', ({ q }) => { const all = live('ARTICLE').filter(({ c }) => (!q.category || c.category === q.category) && (!q.q || `${c.title} ${c.excerpt} ${c.body}`.toLowerCase().includes(q.q.toLowerCase()))).map(({ c, i }) => card(c, i)), size = Number(q.size ?? 9), page = Number(q.page ?? 0), names = {}; for (const { c } of live('ARTICLE')) if (c.category) names[c.category] = (names[c.category] ?? 0) + 1; return { page: { items: all.slice(page * size, page * size + size), total: all.length, page, size }, categories: Object.entries(names).map(([name, total]) => ({ name, total })) } }],
  ['GET', '/public/(articles|pages)/([a-z0-9-]+)', ({ m }) => { const type = m[1] === 'articles' ? 'ARTICLE' : 'PAGE', x = live(type).find(({ c }) => c.slug === m[2]); if (!x) throw missing('This page'); return { ...card(x.c, x.i), body: x.c.body, updatedAt: '2026-12-22T06:00:00Z', ...(type === 'ARTICLE' && { related: live('ARTICLE').filter(({ i }) => i !== x.i).slice(0, 3).map(({ c, i }) => card(c, i)) }) } }],
  ['GET', '/public/places', ({ q }) => { const s = (q.q ?? '').toLowerCase(); return s.length < 2 ? [] : cities.filter((c) => c[0].toLowerCase().startsWith(s) || (c[5] && c[5].startsWith(s))).slice(0, 8).map((c) => ({ name: c[0], country: c[1], latitude: Number(c[2]), longitude: Number(c[3]), timezone: c[4], hindi: c[5] })) }],
  ['GET', '/public/slots', ({ q }) => slots(q.date, db.services.find((s) => s.id === Number(q.serviceId)).duration)],
  ['GET', '/public/coupon', ({ q }) => { const s = db.services.find((x) => x.id === Number(q.serviceId)); if (q.code.toUpperCase() !== 'TEST10') throw bad('This coupon code is not valid'); return { discount: s.price / 10, price: s.price * 0.9 } }],
  ['POST', '/public/contact', ({ b }) => { need(b, 'name', 'email', 'message'); db.messages.push(b) }], ['POST', '/public/app-error', ({ b }) => { db.errors.push(b) }],
  ['GET', '/kundli/transits', ({ q }) => positions(new Date(), Number(q.from ?? 0))], ['POST', '/kundli/calculate', ({ b }) => { need(b, 'date', 'time', 'latitude', 'longitude', 'timezone'); return chart(b) }],
  ['POST', '/kundli/match', ({ b }) => match(chart(b.groom), chart(b.bride))],
  ['POST', '/auth/mobile/register', ({ b }) => { need(b, 'email', 'password', 'fullName'); const email = b.email.trim().toLowerCase(); if (db.users.some((u) => u.email === email)) throw conflict('An account with this email already exists. Try signing in instead.'); const u = { id: db.users.length + 1, email, password: b.password, fullName: b.fullName, phone: b.phone ?? '', role: 'CUSTOMER', language: b.language ?? 'en', totpEnabled: false, deletionRequested: false }; db.users.push(u); return open(u) }],
  ['POST', '/auth/mobile/login', ({ b }) => { const u = db.users.find((x) => x.email === (b.email ?? '').trim().toLowerCase()); if (!u || u.password !== b.password) throw new Oops(401, 'BAD_CREDENTIALS', 'Email or password is incorrect'); return open(u) }],
  ['POST', '/auth/mobile/refresh', ({ b }) => { const [sid, secret] = (b.refreshToken ?? '').split('.'), s = db.sessions.get(sid), ended = new Oops(401, 'SESSION_EXPIRED', 'Please sign in again'); if (!s) throw ended; const u = db.users.find((x) => x.id === s.user); if (sha(secret) === s.hash) return open(u, sid); if (sha(secret) === s.old && Date.now() - s.at < 3e4) { const a = token(); db.access.set(a, { sid, until: Date.now() + db.lifetime }); return { accessToken: a, refreshToken: null, user: view(u) } } db.sessions.delete(sid); throw ended }],
  ['POST', '/auth/mobile/logout', ({ b }) => { db.sessions.delete((b.refreshToken ?? '').split('.')[0]) }], ['POST', '/auth/forgot-password', () => ({ message: 'If that email has an account, a reset link is on its way.' })],
  ['PUT', '/auth/me', ({ b, me }) => { Object.assign(me, { fullName: b.fullName, phone: b.phone, language: b.language }); return view(me) }, 1], ['GET', '/auth/sessions', ({ me, sid }) => [...db.sessions].filter(([, s]) => s.user === me.id).map(([id, s]) => ({ id, ip: '', userAgent: 'consultASTRO/1.0', createdAt: iso(s.at), lastSeenAt: iso(s.at), current: id === sid ? 1 : 0 })), 1], ['DELETE', '/auth/sessions/(.+)', ({ m }) => { db.sessions.delete(m[1]) }, 1],
  ['POST', '/auth/password', ({ b, me }) => { if (b.currentPassword !== me.password) throw bad('Your current password is not right'); me.password = b.newPassword }, 1],
  ['POST', '/bookings', ({ b, me }) => { need(b, 'serviceId', 'fullName', 'email', 'phone', 'dateOfBirth', 'birthTime', 'birthPlace', 'question'); const s = db.services.find((x) => x.id === b.serviceId); if (!s) throw missing('This service'); if (!b.startsAt && db.people.some((p) => p.bookable)) throw bad('Please choose an astrologer and a time'); if (b.startsAt && !slots(new Date(Date.parse(b.startsAt) + 198e5).toISOString().slice(0, 10), s.duration).includes(b.startsAt)) throw conflict('Someone just took that time. Please choose another.')
    const price = b.couponCode ? s.price * 0.9 : s.price, t = token(), x = { id: db.bookings.length + 1, user: me?.id ?? null, access: sha(t), serviceName: s.title, price, discount: s.price - price, paymentStatus: price ? 'PENDING' : 'NOT_REQUIRED', bookingStatus: price ? 'PENDING' : 'CONFIRMED', startsAt: b.startsAt ?? null, endsAt: b.startsAt ? iso(Date.parse(b.startsAt) + s.duration * 6e4) : null, createdAt: iso(Date.now()), astrologerId: b.astrologerId ?? null, astrologerName: b.astrologerId ? 'Demo Astrologer' : null }
    db.bookings.unshift(x); return { bookingId: x.id, bookingToken: t, serviceName: s.title, servicePrice: price, priceUsd: null, paymentRequired: price > 0, holdUntil: iso(Date.now() + 12e5) } }],
  ['GET', '/me/bookings', ({ me }) => db.bookings.filter((b) => b.user === me.id).map(({ access, user, ...b }) => b), 1],
  ['POST', '/me/bookings/(\\d+)/cancel', ({ m, me }) => { const b = own({ bookingId: Number(m[1]) }, me); b.bookingStatus = 'CANCELLED' }, 1], ['POST', '/me/bookings/(\\d+)/reschedule', ({ m, b, me }) => { const x = own({ bookingId: Number(m[1]) }, me); x.startsAt = b.startsAt; x.endsAt = iso(Date.parse(b.startsAt) + 36e5) }, 1],
  ['GET', '/payment/methods', () => ({ razorpay: true, stripe: false })],
  ['POST', '/payment/create-order', ({ b, me }) => { const x = own(b, me); if (x.paymentStatus !== 'PENDING') throw conflict('This booking is already paid'); const p = { id: db.payments.length + 1, bookingId: x.id, provider: 'RAZORPAY', orderId: `order_${db.payments.length + 1}`, amountMinor: Math.round(x.price * 100), refundedMinor: 0, currency: 'INR', status: 'CREATED', serviceName: x.serviceName }; db.payments.push(p); return { orderId: p.orderId, amount: p.amountMinor, currency: 'INR', keyId: 'rzp_test_mock', name: '', email: '', phone: '' } }],
  ['POST', '/payment/verify', ({ b }) => { if (hmac(`${b.razorpayOrderId}|${b.razorpayPaymentId}`) !== b.razorpaySignature) throw bad('The payment signature is not valid'); const p = db.payments.find((x) => x.orderId === b.razorpayOrderId); if (!p) throw missing('This payment'); p.providerPaymentId = b.razorpayPaymentId; paid(p) }],
  ['POST', '/payment/status', ({ b, me }) => { const { id, serviceName, price, paymentStatus, bookingStatus, startsAt } = own(b, me); return { id, serviceName, price, paymentStatus, bookingStatus, startsAt } }],
  ['GET', '/me/payments', ({ me }) => db.payments.filter((p) => p.paidAt && db.bookings.find((b) => b.id === p.bookingId).user === me.id).map((p) => ({ ...p, fullName: me.fullName, email: me.email })), 1],
  ['GET', '/me/birth-profiles', ({ me }) => db.profiles.filter((p) => p.user === me.id), 1], ['POST', '/me/birth-profiles', ({ b, me }) => { need(b, 'label', 'birthDate', 'birthTime', 'place', 'latitude', 'longitude', 'timezone'); const p = { ...b, birthTime: `${b.birthTime}:00`, id: db.profiles.length + 1, user: me.id, gender: null }; db.profiles.push(p); return { id: p.id } }, 1], ['DELETE', '/me/birth-profiles/(\\d+)', ({ m }) => { db.profiles = db.profiles.filter((p) => p.id !== Number(m[1])) }, 1],
  ['GET', '/me/reports', () => db.reports, 1], ['POST', '/ai/report', () => { throw new Oops(503, 'NOT_CONFIGURED', 'AI answers need your live server. This is a demo.') }, 1], ['POST', '/ai/ask', () => { throw new Oops(503, 'NOT_CONFIGURED', 'AI answers need your live server. This is a demo.') }, 1], ['GET', '/me/conversations', () => [], 1],
  ['GET', '/me/notifications', ({ me }) => db.notices.filter((n) => n.user === me.id), 1], ['POST', '/me/devices', ({ b, me }) => { need(b, 'token', 'platform'); db.devices.push({ ...b, user: me.id }) }, 1], ['DELETE', '/me/devices', ({ q }) => { db.devices = db.devices.filter((d) => d.token !== q.token) }, 1],
  ['POST', '/me/deletion-request', ({ me }) => { me.deletionRequested = true }, 1], ['DELETE', '/me/deletion-request', ({ me }) => { me.deletionRequested = false }, 1],
  // Test controls. They do not exist on the real backend.
  ['POST', '/__test/reset', () => { db = fresh() }], ['POST', '/__test/pay', ({ b }) => { let p = db.payments.filter((x) => x.bookingId === b.bookingId).at(-1); if (!p) { const x = db.bookings.find((k) => k.id === b.bookingId); p = { id: 1, bookingId: x.id, provider: 'RAZORPAY', orderId: 'order_x', amountMinor: Math.round(x.price * 100), refundedMinor: 0, currency: 'INR', status: 'CREATED', serviceName: x.serviceName }; db.payments.push(p) } p.providerPaymentId = 'pay_mock'; paid(p) }], ['POST', '/__test/set', ({ b }) => { Object.assign(db, b) }], ['GET', '/__test/state', () => ({ bookings: db.bookings, payments: db.payments, hits: db.hits, devices: db.devices, errors: db.errors, messages: db.messages })], ['POST', '/__test/expire', () => { for (const a of db.access.values()) a.until = 0 }],
].map(([method, path, run, auth]) => ({ method, path: new RegExp(`^${path}$`), run, auth }))

  /** Answers one request the way the backend would: { status, body, lost }. */
  return async function handle(method, path, q, b, bearer) {
    try {
      const r = routes.find((x) => x.method === method && x.path.test(path))
      if (!r) throw missing('This page')
      const a = db.access.get(bearer), ok = a && a.until > Date.now() && db.sessions.has(a.sid), me = ok ? db.users.find((u) => u.id === db.sessions.get(a.sid).user) : null
      if (r.auth && !me) throw new Oops(401, 'UNAUTHENTICATED', 'Please sign in')
      if (!path.startsWith('/__test')) db.hits[`${method} ${path}`] = (db.hits[`${method} ${path}`] ?? 0) + 1
      const body = r.run({ q, b, m: r.path.exec(path), me, sid: a?.sid }), lost = db.dropNext === `${method} ${path}`
      if (lost) db.dropNext = null
      return { status: 200, body, lost }
    } catch (e) {
      if (!e.status) console.error(e)
      return { status: e.status ?? 500, body: { code: e.code ?? 'INTERNAL', message: e.status ? e.message : 'Something went wrong on our side. Please try again.', fields: e.fields ?? {} } }
    }
  }
}
