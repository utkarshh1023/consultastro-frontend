// Store screenshots from the real app screens: npm run e2e:build && node e2e/shots.mjs
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { APP, call, launch, phone } from './web.mjs'

const { browser, stop } = await launch(), out = (d) => fileURLToPath(new URL(`../store/${d}`, import.meta.url))
const SIZES = { 'play-phone': { width: 360, height: 720, scale: 3 }, 'play-tablet': { width: 800, height: 1280, scale: 2 }, 'iphone-6.9': { width: 440, height: 956, scale: 3 }, 'ipad-13': { width: 1032, height: 1376, scale: 2 } }
await call('/__test/reset', {})
for (const [dir, size] of Object.entries(SIZES)) for (const lang of dir.includes('phone') ? ['en', 'hi'] : ['en']) {
  const p = await phone(browser, { ...size, settings: { lang } }), t = (en, hi) => (lang === 'hi' ? hi : en), save = async (n) => { await p.waitForTimeout(900); await p.screenshot({ path: `${out(`${dir}-${lang}`)}/${n}.png` }) }
  const last = (l) => p.getByTestId(l).filter({ visible: true }).last()
  mkdirSync(out(`${dir}-${lang}`), { recursive: true })
  await p.goto(APP); await p.waitForTimeout(2200); await save('1-sky')
  await p.goto(`${APP}/kundli`); await p.waitForTimeout(1800)
  for (const [k, v] of [[t('Day', 'दिन'), '04'], [t('Month', 'माह'), '05'], [t('Year', 'वर्ष'), '1992'], [t('Hour', 'घंटा'), '6'], [t('Minute', 'मिनट'), '30'], [t('Place of birth', 'जन्म स्थान'), 'Buxar']]) await last(`field-${k}`).fill(v)
  await last('place-0').click(); await last(`button-${t('Show my Kundli', 'मेरी कुंडली दिखाएँ')}`).click(); await p.waitForTimeout(1500); await save('2-kundli')
  await last(`chip-${t('Dasha', 'दशा')}`).click(); await save('3-dasha')
  await p.goto(`${APP}/services/career-consultation`); await p.waitForTimeout(1800); await save('4-consultation')
  await p.goto(`${APP}/book/career-consultation`); await p.waitForTimeout(2600); await save('5-choose-a-time')
  await p.goto(`${APP}/sky`); await p.waitForTimeout(1800); await save('6-panchang')
  await p.context().close()
}
await stop()
