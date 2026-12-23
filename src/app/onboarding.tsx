import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useRef, useState } from 'react'
import { ScrollView, View, useWindowDimensions } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HouseMark, SkyWheel } from '@/astro/drawing'
import { useSky } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { Button, Chip, Row, T } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

export default function Onboarding() {
  const t = useT(), c = useTheme(), edge = useSafeAreaInsets(), { width, height } = useWindowDimensions()
  const { lang, set } = useSettings(), sky = useSky(), pager = useRef<React.ComponentRef<typeof ScrollView>>(null), [at, setAt] = useState(0)
  const art = Math.min(width - 56, height * 0.42, 380)
  const pages = [
    { title: t('Your sky, calculated', 'आपका आकाश, गणना से'), text: t('This is where the nine grahas are right now. Your Kundli is the same picture for the minute you were born.', 'इस क्षण नौ ग्रह यहाँ हैं। कुंडली आपके जन्म के क्षण का यही चित्र है।'), art: <SkyWheel planets={sky.data?.planets ?? []} size={art} lang={lang} label={t('The sky now', 'अभी का आकाश')} /> },
    { title: t('Every subject has a house', 'हर विषय का एक भाव है'), text: t('Career is the tenth, marriage the seventh. Choose the question that matters, and we open that part of your chart.', 'करियर दशम, विवाह सप्तम। अपना प्रश्न चुनें, हम कुंडली का वही भाग खोलेंगे।'), art: <View style={{ width: art, height: art, flexDirection: 'row', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'center' }}>{([[10], [7], [5], [2, 11]]).map((h, i) => <View key={i} style={{ alignItems: 'center', gap: 6 }}><HouseMark houses={h} size={art * 0.36} color={c.gold} /><T size="small" color={c.haze}>{[t('Career', 'करियर'), t('Marriage', 'विवाह'), t('Education', 'शिक्षा'), t('Money', 'धन')][i]}</T></View>)}</View> },
    { title: t('Then talk to a person', 'फिर ज्योतिषी से बात करें'), text: t('Pick a free time, pay securely, and sit down with an astrologer who already has your chart.', 'खाली समय चुनें, सुरक्षित भुगतान करें, और उस ज्योतिषी से बात करें जिसके पास आपकी कुंडली है।'), art: <View style={{ width: art, height: art, justifyContent: 'center', gap: 12 }}>{[[t('Choose a subject', 'विषय चुनें'), 10], [t('Choose a time', 'समय चुनें'), 1], [t('Talk', 'बातचीत'), 7]].map(([label, h], i) => <Row key={i} style={{ backgroundColor: c.ink, borderColor: c.line, borderWidth: 1, borderRadius: 18, padding: 16, gap: 16, marginLeft: i * 18, marginRight: (2 - i) * 18 }}><HouseMark houses={[h as number]} size={42} color={c.gold} /><T size="h3">{label}</T></Row>)}</View> },
  ]
  const last = at === pages.length - 1
  const finish = () => { set({ onboarded: true }); router.replace('/') }
  const next = () => { if (last) finish(); else pager.current?.scrollTo({ x: width * (at + 1), animated: true }) }
  return (
    <View style={{ flex: 1, backgroundColor: c.night }}>
      <LinearGradient colors={[c.skyA, c.skyB, c.night]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.62 }} />
      <Row style={{ paddingTop: edge.top + 10, paddingHorizontal: 20, justifyContent: 'space-between' }}><Row style={{ gap: 6 }}><Chip label="English" on={lang === 'en'} onPress={() => set({ lang: 'en' })} /><Chip label="हिंदी" on={lang === 'hi'} onPress={() => set({ lang: 'hi' })} /></Row>{!last && <Button kind="text" small title={t('Skip', 'छोड़ें')} onPress={finish} />}</Row>
      <ScrollView ref={pager} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={32} onScroll={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))} style={{ flex: 1 }}>
        {pages.map((p, i) => <ScrollView key={i} style={{ width }} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 12 }}><Animated.View entering={FadeIn.duration(600)}>{p.art}</Animated.View><T size="hero" center style={{ marginTop: 14 }}>{p.title}</T><T center color={c.haze} style={{ maxWidth: 440 }}>{p.text}</T></ScrollView>)}
      </ScrollView>
      <View style={{ paddingHorizontal: 28, paddingBottom: edge.bottom + 20, gap: 20 }}>
        <Row style={{ justifyContent: 'center', gap: 8 }}>{pages.map((_, i) => <View key={i} style={{ width: i === at ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: i === at ? c.gold : c.edge }} />)}</Row>
        <Button kind="gold" title={last ? t('Get started', 'शुरू करें') : t('Next', 'आगे')} onPress={next} />
      </View>
    </View>
  )
}
