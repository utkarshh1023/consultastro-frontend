import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'
import { Platform } from 'react-native'
import { cells, type Drawn } from '@/astro/drawing'
import { NAKSHATRAS, PLANETS, SIGNS, nameOf } from '@/astro/jyotish'
import { day, degrees, money, when } from './format'
import { placeName } from './queries'
import type { Lang } from './settings'
import type { Birth, Chart, Payment, SiteInfo } from './types'

export const escape = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const page = (brand: string, title: string, body: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
@page{margin:16mm}body{font:12pt/1.5 "Noto Sans","Noto Sans Devanagari",sans-serif;color:#14183a;margin:0}header{background:#0a0e24;color:#dcc189;padding:14px 18px;display:flex;justify-content:space-between;font-size:15pt}
header span{color:#e6e2f5;font-size:10.5pt;align-self:center}h2{font:600 14pt Georgia,serif;margin:20px 0 8px}table{width:100%;border-collapse:collapse;font-size:10.5pt}td,th{border-bottom:1px solid #d0d6ea;padding:6px 8px;text-align:left}
.pair{display:flex;gap:18px}.pair div{flex:1;break-inside:avoid}svg{width:100%}small{color:#4d5376;font-size:9.5pt}tr{break-inside:avoid}</style></head><body><header>${escape(brand)}<span>${escape(title)}</span></header>${body}</body></html>`

function draw(lagna: number, planets: Drawn[], lang: Lang) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 404 404">${cells('north', lagna).map((c) => {
    const here = planets.filter((p) => p.sign === c.sign), wide = here.length > 4 ? 3 : 2, f = here.length > 4 ? 14 : 17, rows = Math.ceil(here.length / wide)
    return `<polygon points="${c.poly}" fill="${c.house === 1 ? '#fdeccb' : '#fff'}" stroke="#a8701c" stroke-width="1.4"/><text x="${c.nx}" y="${c.ny}" text-anchor="middle" font-size="14" fill="#5b6088">${c.sign + 1}</text>${here.map((p, i) => {
      const r = Math.floor(i / wide), n = Math.min(wide, here.length - r * wide)
      return `<text x="${c.x + ((i % wide) - (n - 1) / 2) * f * 1.75}" y="${c.y + (r - (rows - 1) / 2) * (f + 3) + 5}" text-anchor="middle" font-size="${f}" font-weight="600" fill="${PLANETS[p.name].light}">${lang === 'hi' ? PLANETS[p.name].shortHi : PLANETS[p.name].short}</text>`
    }).join('')}`
  }).join('')}</svg>`
}

export function kundliHtml(chart: Chart, birth: Birth, brand: string, lang: Lang) {
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en), d9 = chart.vargas.D9
  const row = (a: string, b: string) => `<tr><td><small>${escape(a)}</small></td><td>${escape(b)}</td></tr>`
  return page(brand, t('Kundli', 'कुंडली'), `
<h2>${escape(birth.label || t('Birth details', 'जन्म विवरण'))}</h2><table>${row(t('Born', 'जन्म'), `${birth.date.split('-').reverse().join('-')}, ${birth.time} (UTC${chart.utcOffset === 'Z' ? '' : chart.utcOffset})`)}${row(t('Place', 'स्थान'), `${placeName(birth.place)} (${chart.latitude.toFixed(2)}, ${chart.longitude.toFixed(2)})`)}
${row(t('Lagna', 'लग्न'), `${nameOf(SIGNS[chart.lagna.sign], lang)} ${degrees(chart.lagna.degree)}`)}${row(t('Ayanamsa', 'अयनांश'), `${chart.ayanamsaName} ${degrees(chart.ayanamsa)}`)}</table>
<div class="pair"><div><h2>${t('Birth chart', 'जन्म कुंडली')}</h2>${draw(chart.lagna.sign, chart.planets, lang)}</div><div><h2>${t('Navamsa', 'नवमांश')}</h2>${draw(d9.lagna, Object.entries(d9.planets).map(([name, sign]) => ({ name, sign })), lang)}</div></div>
<h2>${t('Planetary positions', 'ग्रह स्थिति')}</h2><table><tr>${[t('Graha', 'ग्रह'), t('Sign', 'राशि'), t('Degree', 'अंश'), t('Nakshatra', 'नक्षत्र'), t('House', 'भाव')].map((h) => `<th>${h}</th>`).join('')}</tr>
${chart.planets.map((p) => `<tr><td>${nameOf(PLANETS[p.name], lang)}${p.retrograde && !['Rahu', 'Ketu'].includes(p.name) ? t(' (R)', ' (व)') : ''}</td><td>${nameOf(SIGNS[p.sign], lang)}</td><td>${degrees(p.degree)}</td><td>${nameOf(NAKSHATRAS[p.nakshatra], lang)} ${p.pada}</td><td>${p.house}</td></tr>`).join('')}</table>
<h2>${t('Vimshottari dasha', 'विंशोत्तरी दशा')}</h2><table>${chart.dashas.map((d) => `<tr><td>${nameOf(PLANETS[d.lord], lang)}</td><td>${day(d.start, lang)}</td><td>${day(d.end, lang)}</td></tr>`).join('')}</table>
<p><small>${t('Calculated by engine', 'गणना इंजन')} ${escape(chart.engineVersion)}. ${t('Astrology is a tradition of belief, not a certainty. Place data: GeoNames, CC BY 4.0.', 'ज्योतिष आस्था की परंपरा है, निश्चितता नहीं। स्थान: GeoNames, CC BY 4.0।')}</small></p>`)
}

export function receiptHtml(p: Payment, site: SiteInfo['site'], lang: Lang) {
  const t = (en: string, hi: string) => (lang === 'hi' ? hi : en)
  const row = (a: string, b: string) => `<tr><td><small>${escape(a)}</small></td><td>${escape(b)}</td></tr>`
  return page(site.brand, t('Payment receipt', 'भुगतान रसीद'), `<h2>${escape(p.serviceName)}</h2><table>${row(t('Paid by', 'भुगतानकर्ता'), `${p.fullName}, ${p.email}`)}${row(t('Booking', 'बुकिंग'), `#${p.bookingId}`)}${row(t('Date', 'तिथि'), when(p.paidAt, lang) + `, ${new Date(p.paidAt).getFullYear()}`)}${row(t('Amount', 'राशि'), money(p.amountMinor, p.currency))}
${p.refundedMinor ? row(t('Refunded', 'धनवापसी'), money(p.refundedMinor, p.currency)) : ''}${row(t('Payment reference', 'भुगतान संदर्भ'), `${p.provider} ${p.providerPaymentId}`)}</table>${site.address ? `<p><small>${escape(site.address)}</small></p>` : ''}<p><small>${t('This is a payment receipt, not a tax invoice.', 'यह भुगतान रसीद है, कर चालान नहीं।')}</small></p>`)
}

export async function sharePdf(html: string, title: string) {
  if (Platform.OS === 'web') { await Print.printAsync({ html }); return }
  const { uri } = await Print.printToFileAsync({ html })
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title })
}
