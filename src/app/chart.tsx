import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { ChevronDown, ChevronUp } from '@/ui/icons'
import { useState } from 'react'
import { Pressable, View, useWindowDimensions } from 'react-native'
import { KundliChart, type Drawn } from '@/astro/drawing'
import { HOUSES, NAKSHATRAS, PLANETS, SIGNS, nameOf } from '@/astro/jyotish'
import { queryClient } from '@/lib/client'
import { useDraft } from '@/lib/draft'
import { day, degrees, words } from '@/lib/format'
import { kundliHtml, sharePdf } from '@/lib/pdf'
import { placeName, saveProfile, useChart, useProfiles, useSite } from '@/lib/queries'
import { useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import type { Chart, Period, Planet } from '@/lib/types'
import { Button, Card, Chip, Chips, Empty, Line, Load, Row, Screen, T, failed, toast } from '@/ui/kit'
import { GUTTER, useTheme } from '@/ui/theme'

const DIGNITY: Record<string, [string, string]> = { EXALTED: ['Exalted', 'उच्च'], DEBILITATED: ['Debilitated', 'नीच'], OWN: ['Own sign', 'स्वराशि'] }
const VARGA: Record<string, [string, string]> = { D1: ['Birth chart (D1)', 'जन्म कुंडली (D1)'], D9: ['Navamsa (D9)', 'नवमांश (D9)'], D10: ['Dashamsa, work (D10)', 'दशमांश (D10)'], D7: ['Saptamsa, children (D7)', 'सप्तमांश (D7)'], D12: ['Dwadashamsa, parents (D12)', 'द्वादशांश (D12)'] }

function Dashas({ list, now, level = 0 }: { list: Period[]; now: number; level?: number }) {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), current = list.findIndex((d) => Date.parse(d.start) <= now && now < Date.parse(d.end)), [open, setOpen] = useState(level ? -1 : current)
  return <View>{list.map((d, i) => { const g = PLANETS[d.lord], on = i === current, more = d.sub.length > 0; return (
    <View key={i} style={{ marginLeft: level * 14 }}>
      <Pressable disabled={!more} accessibilityRole={more ? 'button' : undefined} accessibilityState={{ expanded: open === i }} onPress={() => setOpen(open === i ? -1 : i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderBottomWidth: 1, borderBottomColor: c.line }}>
        <View style={{ width: 4, height: 28, borderRadius: 2, backgroundColor: c.isDark ? g.color : g.light }} />
        <View style={{ flex: 1 }}><T bold={on}>{nameOf(g, lang)}{on ? `  ·  ${t('now', 'अभी')}` : ''}</T><T size="small" color={c.haze}>{day(d.start, lang)} – {day(d.end, lang)}</T></View>{more && (open === i ? <ChevronUp size={18} color={c.haze} /> : <ChevronDown size={18} color={c.haze} />)}
      </Pressable>
      {open === i && more && <Dashas list={d.sub} now={now} level={level + 1} />}
    </View>) })}</View>
}

function PlanetCard({ p }: { p: Planet }) {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), g = PLANETS[p.name], tags = [p.dignity && DIGNITY[p.dignity] ? t(...DIGNITY[p.dignity]) : p.dignity ? words(p.dignity) : '', p.retrograde && !['Rahu', 'Ketu'].includes(p.name) ? t('Retrograde', 'वक्री') : '', p.combust ? t('Combust', 'अस्त') : ''].filter(Boolean)
  return <Card style={{ gap: 4, padding: 16 }}><Row style={{ justifyContent: 'space-between' }}><T size="h3" color={c.isDark ? g.color : g.light}>{nameOf(g, lang)}</T><T bold>{nameOf(SIGNS[p.sign], lang)} {degrees(p.degree)}</T></Row><T>{t(`House ${p.house}`, `भाव ${p.house}`)}: {lang === 'hi' ? HOUSES[p.house - 1].noteHi : HOUSES[p.house - 1].note}</T><T size="small" color={c.haze}>{nameOf(NAKSHATRAS[p.nakshatra], lang)}, {t('pada', 'चरण')} {p.pada}{tags.length ? `  ·  ${tags.join(', ')}` : ''}</T><T size="small" color={c.haze}>{lang === 'hi' ? g.noteHi : g.note}</T></Card>
}

function Result({ chart }: { chart: Chart }) {
  const t = useT(), c = useTheme(), { lang, chartStyle, set } = useSettings(), { width } = useWindowDimensions(), site = useSite().data, birth = useDraft((s) => s.birth)!, user = useSession((s) => s.user), profiles = useProfiles()
  const [tab, setTab] = useState('chart'), [d, setD] = useState('D1'), [picked, setPicked] = useState<string | null>(null), [now] = useState(() => Date.now()), size = Math.min(width - GUTTER * 2, 460)
  const known = profiles.data?.some((p) => p.birthDate === birth.date && p.birthTime.startsWith(birth.time) && Math.abs(p.latitude - birth.place.latitude) < 0.001)
  const save = useMutation({ mutationFn: () => saveProfile(birth, birth.label || t('My chart', 'मेरी कुंडली')), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['me', 'profiles'] }); toast(t('Saved to your account', 'खाते में सहेजा गया')) }, onError: failed })
  const pdf = useMutation({ mutationFn: () => sharePdf(kundliHtml(chart, birth, site?.site.brand ?? 'consultASTRO', lang), t('Kundli', 'कुंडली')), onError: () => toast(t('The PDF could not be created', 'PDF नहीं बन सका'), true) })
  const v = chart.vargas[d], list: Drawn[] = d === 'D1' ? chart.planets : Object.entries(v.planets).map(([name, sign]) => ({ name, sign })), styles = site?.astrology.chartStyles ?? ['north', 'south', 'east'], one = chart.planets.find((p) => p.name === picked)
  const facts = chart.planets.find((p) => p.name === 'Moon')!
  return (
    <View style={{ gap: 18 }}>
      <View><T size="h1">{birth.label || t('Your Kundli', 'आपकी कुंडली')}</T><T color={c.haze}>{birth.date.split('-').reverse().join('-')}, {birth.time}, {placeName(birth.place)}</T></View>
      <Chips bleed>{[['chart', t('Chart', 'कुंडली')], ['planets', t('Planets', 'ग्रह')], ['dasha', t('Dasha', 'दशा')], ['details', t('Details', 'विवरण')]].map(([k, l]) => <Chip key={k} label={l} on={tab === k} onPress={() => setTab(k)} />)}</Chips>
      {tab === 'chart' && <>
        <Chips bleed>{(site?.astrology.vargas ?? ['D1', 'D9', 'D10', 'D7', 'D12']).filter((k) => chart.vargas[k]).map((k) => <Chip key={k} label={VARGA[k] ? t(...VARGA[k]) : k} on={d === k} onPress={() => { setD(k); setPicked(null) }} />)}</Chips>
        <View style={{ alignItems: 'center' }}><KundliChart style={chartStyle} lagna={v.lagna} planets={list} lang={lang} size={size} title={VARGA[d] ? t(...VARGA[d]) : d} selected={picked} onSelect={d === 'D1' ? (n) => setPicked(picked === n ? null : n) : undefined} /></View>
        {one ? <PlanetCard p={one} /> : d === 'D1' && <T size="small" color={c.haze} center>{t('Touch a graha to read it.', 'ग्रह छूकर पढ़ें।')}</T>}
        {styles.length > 1 && <Row style={{ justifyContent: 'center' }}>{styles.map((k) => <Chip key={k} label={{ north: t('North', 'उत्तर'), south: t('South', 'दक्षिण'), east: t('East', 'पूर्व') }[k]} on={chartStyle === k} onPress={() => set({ chartStyle: k })} />)}</Row>}
        <Card style={{ paddingVertical: 6 }}><Line label={t('Lagna', 'लग्न')} value={`${nameOf(SIGNS[chart.lagna.sign], lang)} ${degrees(chart.lagna.degree)}`} /><Line label={t('Moon sign', 'चंद्र राशि')} value={nameOf(SIGNS[facts.sign], lang)} /><Line label={t('Birth star', 'जन्म नक्षत्र')} value={`${nameOf(NAKSHATRAS[facts.nakshatra], lang)}, ${facts.pada}`} />{chart.currentDasha[0] && <Line label={t('Running dasha', 'वर्तमान दशा')} value={chart.currentDasha.slice(0, 2).map((x) => nameOf(PLANETS[x.lord], lang)).join(' / ')} />}</Card>
      </>}
      {tab === 'planets' && <View style={{ gap: 12 }}>{chart.planets.map((p) => <PlanetCard key={p.name} p={p} />)}</View>}
      {tab === 'dasha' && <><T color={c.haze}>{t('Vimshottari periods. Open one to see the periods inside it.', 'विंशोत्तरी दशा। भीतर की दशा देखने के लिए खोलें।')}</T><Dashas list={chart.dashas} now={now} /></>}
      {tab === 'details' && <><Card style={{ paddingVertical: 6 }}><Line label={t('Clock at birth', 'जन्म समय क्षेत्र')} value={`UTC${chart.utcOffset === 'Z' ? '' : chart.utcOffset}, ${chart.timezone}`} /><Line label={t('Coordinates', 'अक्षांश, देशांतर')} value={`${chart.latitude.toFixed(4)}, ${chart.longitude.toFixed(4)}`} /><Line label={t('Ayanamsa', 'अयनांश')} value={`${words(chart.ayanamsaName)} ${degrees(chart.ayanamsa)}`} /><Line label={t('Manglik', 'मांगलिक')} value={chart.manglik.fromLagna || chart.manglik.fromMoon ? [chart.manglik.fromLagna && t('from Lagna', 'लग्न से'), chart.manglik.fromMoon && t('from Moon', 'चंद्र से')].filter(Boolean).join(', ') : t('No', 'नहीं')} /><Line label={t('Engine', 'इंजन')} value={chart.engineVersion} /></Card>{chart.notes.map((n) => <Card key={n}><T>{n}</T></Card>)}<T size="small" color={c.haze}>{t('Place data: GeoNames, CC BY 4.0.', 'स्थान: GeoNames, CC BY 4.0।')}</T></>}
      <View style={{ gap: 12, marginTop: 8 }}>
        <Button kind="gold" title={t('Talk it through with an astrologer', 'ज्योतिषी से इस पर बात करें')} onPress={() => router.push('/explore')} />
        {user ? !known && <Button kind="line" title={t('Save to my account', 'खाते में सहेजें')} busy={save.isPending} onPress={() => save.mutate()} /> : <Button kind="line" title={t('Sign in to save it', 'सहेजने के लिए साइन इन करें')} onPress={() => router.push('/auth')} />}
        <Button kind="line" title={t('Share as PDF', 'PDF साझा करें')} busy={pdf.isPending} onPress={() => pdf.mutate()} />
      </View>
    </View>
  )
}

export default function ChartPage() {
  const birth = useDraft((s) => s.birth), q = useChart(birth), t = useT()
  return <Screen back>{birth ? <Load q={q}>{(chart) => <Result chart={chart} />}</Load> : <Empty title={t('Enter birth details first', 'पहले जन्म विवरण भरें')} action={t('Make a Kundli', 'कुंडली बनाएँ')} onAction={() => router.replace('/kundli')} />}</Screen>
}
