import { router, useLocalSearchParams } from 'expo-router'
import { Share2 } from '@/ui/icons'
import { Share, View } from 'react-native'
import { HouseMark, housesFor } from '@/astro/drawing'
import { HOUSES } from '@/astro/jyotish'
import { openLink, share } from '@/lib/links'
import { soldInApp } from '@/lib/pay'
import { useServices, useSite } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { Price, ServiceArt } from '@/ui/cards'
import { Button, Empty, Line, Load, Row, Screen, T, Tap } from '@/ui/kit'
import { Prose } from '@/ui/Prose'
import { useTheme } from '@/ui/theme'

export default function ServicePage() {
  const { slug } = useLocalSearchParams<{ slug: string }>(), t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), q = useServices(), site = useSite().data?.site
  const s = q.data?.find((x) => x.slug === slug), link = share(`/services/${slug}`), open = site?.flags.booking !== false
  return (
    <Screen back right={link ? <Tap accessibilityLabel={t('Share', 'साझा करें')} onPress={() => Share.share({ message: `${s?.title ?? ''} ${link}`.trim() }).catch(() => {})} style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}><Share2 size={21} color={c.text} strokeWidth={1.7} /></Tap> : undefined}
      footer={s && (soldInApp(s) ? <Row style={{ justifyContent: 'space-between' }}><Price s={s} size="h2" /><Button kind="gold" title={open ? t('Book now', 'अभी बुक करें') : t('Booking is closed', 'बुकिंग बंद है')} disabled={!open} onPress={() => router.push(`/book/${s.slug}`)} style={{ minWidth: 160 }} /></Row> : <T center color={c.haze}>{t('Written reports cannot be bought in this app.', 'लिखित रिपोर्ट इस ऐप में नहीं खरीदी जा सकती।')}</T>)}>
      <Load q={q}>{() => (!s ? <Empty title={t('This consultation is not available', 'यह परामर्श उपलब्ध नहीं है')} action={t('See consultations', 'परामर्श देखें')} onAction={() => router.replace('/explore')} /> : (
        <View style={{ gap: 18 }}>
          <View style={{ borderRadius: 22, overflow: 'hidden' }}><ServiceArt s={s} height={210} mark={130} /></View>
          <View style={{ gap: 8 }}><T size="small" bold color={c.gold}>{s.category}</T><T size="hero">{s.title}</T><T color={c.haze} style={{ fontSize: 17, lineHeight: 27 }}>{s.description}</T></View>
          <View><Line label={t('Length', 'अवधि')} value={`${s.duration} ${t('minutes', 'मिनट')}`} /><Line label={t('How', 'कैसे')} value={s.deliveryType === 'LIVE' ? t('Live, one to one', 'सीधी बातचीत, एक से एक') : t('Written report', 'लिखित रिपोर्ट')} /></View>
          {!!s.details && <Prose html={/<[a-z]/i.test(s.details) ? s.details : undefined} markdown={/<[a-z]/i.test(s.details) ? undefined : s.details} />}
          <View style={{ gap: 12 }}><T size="h2">{t('What we look at', 'हम क्या देखते हैं')}</T>{housesFor(s).map((h) => <Row key={h} style={{ gap: 16 }}><HouseMark houses={[h]} size={46} color={c.gold} /><View style={{ flex: 1 }}><T bold>{t(`House ${h}`, `भाव ${h}`)}</T><T color={c.haze}>{lang === 'hi' ? HOUSES[h - 1].noteHi : HOUSES[h - 1].note}</T></View></Row>)}</View>
          {!!site?.bookingPolicy && <View style={{ gap: 6 }}><T size="h3">{t('Booking policy', 'बुकिंग नीति')}</T><T color={c.haze}>{site.bookingPolicy}</T></View>}
          {!!site?.refundPolicy && <View style={{ gap: 6 }}><T size="h3">{t('Refunds', 'धनवापसी')}</T><T color={c.haze}>{site.refundPolicy}</T></View>}
          <T size="small" color={c.haze}>{t('Astrology is a tradition of belief. It does not replace medical, legal or financial advice. ', 'ज्योतिष आस्था की परंपरा है। यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं। ')}<T size="small" color={c.gold} onPress={() => openLink('/terms')}>{t('Terms', 'शर्तें')}</T></T>
        </View>))}</Load>
    </Screen>
  )
}
