import { View, useWindowDimensions } from 'react-native'
import { MoonFace, SkyWheel } from '@/astro/drawing'
import { NAKSHATRAS, PLANETS, SIGNS, nameOf } from '@/astro/jyotish'
import { panchang } from '@/astro/panchang'
import { degrees, when } from '@/lib/format'
import { useSky } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { Card, Line, Load, Row, Screen, Section, T } from '@/ui/kit'
import { GUTTER, useTheme } from '@/ui/theme'

export default function Sky() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), q = useSky(), { width } = useWindowDimensions(), size = Math.min(width - GUTTER * 2, 420), pair = (x: [string, string]) => t(x[0], x[1])
  return (
    <Screen back title={t('Panchang', 'पंचांग')} sky refresh={() => q.refetch()}>
      <Load q={q}>{(d) => { const p = panchang(d.planets); return <>
        <Row style={{ gap: 18, marginBottom: 14 }}><MoonFace apart={p.apart} size={74} /><View style={{ flex: 1 }}><T size="h1">{p.waxing ? t('Shukla', 'शुक्ल') : t('Krishna', 'कृष्ण')} {pair(p.tithi)}</T><T color={c.haze}>{when(d.at, lang)}</T></View></Row>
        <Card style={{ paddingVertical: 6 }}><Line label={t('Paksha', 'पक्ष')} value={p.waxing ? t('Shukla, waxing', 'शुक्ल') : t('Krishna, waning', 'कृष्ण')} /><Line label={t('Tithi', 'तिथि')} value={pair(p.tithi)} /><Line label={t('Nakshatra', 'नक्षत्र')} value={`${nameOf(NAKSHATRAS[p.nakshatra], lang)}, ${t('pada', 'चरण')} ${p.pada}`} /><Line label={t('Yoga', 'योग')} value={pair(p.yoga)} /><Line label={t('Karana', 'करण')} value={pair(p.karana)} /><Line label={t('Moon in', 'चंद्र राशि')} value={nameOf(SIGNS[p.moonSign], lang)} /><Line label={t('Sun in', 'सूर्य राशि')} value={nameOf(SIGNS[p.sunSign], lang)} /></Card>
        <T size="small" color={c.haze} style={{ marginTop: 10 }}>{t('For this minute, not from sunrise. Sunrise, Rahu Kaal and muhurta are not available yet.', 'यह इसी क्षण का है, सूर्योदय से नहीं। सूर्योदय, राहु काल और मुहूर्त अभी उपलब्ध नहीं।')}</T>
        <Section title={t('Where the grahas are', 'ग्रह कहाँ हैं')}><View style={{ alignItems: 'center', marginBottom: 14 }}><SkyWheel planets={d.planets} size={size} lang={lang} label={t('The sky now', 'अभी का आकाश')} /></View><Card style={{ paddingVertical: 6 }}>{d.planets.map((x) => <Line key={x.name} label={nameOf(PLANETS[x.name], lang)} value={`${nameOf(SIGNS[x.sign], lang)} ${degrees(x.degree)}${x.retrograde && !['Rahu', 'Ketu'].includes(x.name) ? t(', retrograde', ', वक्री') : ''}`} />)}</Card></Section>
      </> }}</Load>
    </Screen>
  )
}
