import { Image } from 'expo-image'
import { router } from 'expo-router'
import { Bell, ChevronRight, HeartHandshake, MessageCircle, ScrollText, Sparkles } from '@/ui/icons'
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { MoonFace, SkyWheel } from '@/astro/drawing'
import { HOUSES, NAKSHATRAS, PLANETS, SIGNS, nameOf } from '@/astro/jyotish'
import { panchang } from '@/astro/panchang'
import { queryClient } from '@/lib/client'
import { imageUrl } from '@/lib/config'
import { clock } from '@/lib/format'
import { openLink } from '@/lib/links'
import { fromProfile, useAstrologers, useBookings, useChart, useLatest, useNotices, useProfiles, useServices, useSite, useSky } from '@/lib/queries'
import { useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import { ArticleRow, BookingCard, ServiceCard } from '@/ui/cards'
import { Button, Card, Line, Load, Row, Screen, Section, Skeleton, T, Tap } from '@/ui/kit'
import { GUTTER, useTheme } from '@/ui/theme'

/** Where the Moon and slow planets fall, counted from the person's own Moon sign. Placement is calculated; the words are the houses' usual meanings. */
function ForYou() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), profiles = useProfiles(), first = profiles.data?.[0]
  const chart = useChart(first ? fromProfile(first) : null), moon = chart.data?.planets.find((p) => p.name === 'Moon')?.sign
  const sky = useSky(moon ?? 0)
  if (!first || moon === undefined || !sky.data) return null
  return (
    <Section title={t(`Today from ${SIGNS[moon].en} Moon`, `आज, ${SIGNS[moon].hi} चंद्र से`)}>
      <Card style={{ paddingVertical: 6 }}>
        {['Moon', 'Jupiter', 'Saturn'].map((n) => { const p = sky.data.planets.find((x) => x.name === n)!, h = HOUSES[p.house - 1]; return <Line key={n} label={`${nameOf(PLANETS[n], lang)}, ${t(`house ${p.house}`, `भाव ${p.house}`)}`} value={lang === 'hi' ? h.noteHi : h.note} /> })}
        <T size="small" color={c.haze} style={{ paddingVertical: 12 }}>{t('Real transits for ', 'वास्तविक गोचर: ') + first.label + t('. A written daily horoscope is not available yet.', '। लिखित दैनिक राशिफल अभी उपलब्ध नहीं है।')}</T>
      </Card>
    </Section>
  )
}

function Today() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), { width } = useWindowDimensions(), sky = useSky(), size = Math.min(width - GUTTER * 2, 380)
  const p = sky.data && panchang(sky.data.planets), pair = (x: [string, string]) => t(x[0], x[1])
  return (
    <View>
      <View style={{ alignItems: 'center', marginTop: 6 }}>
        <View style={{ width: size, height: size }}>
          <SkyWheel planets={sky.data?.planets ?? []} size={size} lang={lang} label={sky.data ? t('The sky now: ', 'अभी का आकाश: ') + sky.data.planets.map((x) => `${nameOf(PLANETS[x.name], lang)} ${nameOf(SIGNS[x.sign], lang)}`).join(', ') : t('Loading the sky', 'आकाश लोड हो रहा है')} />
          <Pressable accessibilityRole="button" accessibilityLabel={t('Open today’s panchang and transits', 'आज का पंचांग और गोचर खोलें')} onPress={() => router.push('/sky')} style={{ position: 'absolute', left: size * 0.29, top: size * 0.29, width: size * 0.42, height: size * 0.42, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            {p ? <><MoonFace apart={p.apart} size={size * 0.13} /><T size="small" bold center>{p.waxing ? t('Shukla', 'शुक्ल') : t('Krishna', 'कृष्ण')} {pair(p.tithi)}</T><T size="tiny" color={c.haze} center>{nameOf(NAKSHATRAS[p.nakshatra], lang)}</T></> : <Skeleton width={70} height={44} />}
          </Pressable>
        </View>
      </View>
      {p && <Card onPress={() => router.push('/sky')} label={t('Today’s panchang', 'आज का पंचांग')} style={{ marginTop: 16 }}>
        <Row style={{ justifyContent: 'space-between' }}><T size="h3">{t('Today’s panchang', 'आज का पंचांग')}</T><Row style={{ gap: 2 }}><T size="small" color={c.haze}>{clock(sky.data!.at, lang)}</T><ChevronRight size={18} color={c.haze} /></Row></Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, marginTop: 12 }}>{[[t('Tithi', 'तिथि'), pair(p.tithi)], [t('Nakshatra', 'नक्षत्र'), nameOf(NAKSHATRAS[p.nakshatra], lang)], [t('Yoga', 'योग'), pair(p.yoga)], [t('Karana', 'करण'), pair(p.karana)]].map(([a, b]) => <View key={a} style={{ width: '50%', paddingRight: 8 }}><T size="small" color={c.haze}>{a}</T><T bold>{b}</T></View>)}</View>
      </Card>}
    </View>
  )
}

export default function Home() {
  const t = useT(), c = useTheme(), { width } = useWindowDimensions(), user = useSession((s) => s.user), seen = useSettings((s) => s.noticesSeenAt)
  const site = useSite().data, services = useServices(), latest = useLatest(), bookings = useBookings(), people = useAstrologers(), notices = useNotices()
  const now = Date.now(), next = bookings.data?.filter((b) => ['CONFIRMED', 'PENDING', 'NEEDS_RESCHEDULE'].includes(b.bookingStatus) && (!b.startsAt || Date.parse(b.endsAt ?? b.startsAt) > now)).sort((a, b) => (a.startsAt ?? '9').localeCompare(b.startsAt ?? '9'))[0]
  const unread = notices.data?.some((n) => n.createdAt > seen), flags = site?.site.flags, offers = site?.homepage.banners.filter((b) => b.enabled !== false && b.title) ?? [], guide = people.data?.[0], face = imageUrl(guide?.photoUrl)
  const quick = [
    { icon: Sparkles, label: t('Ask AI', 'AI से पूछें'), to: '/ask', on: flags?.ai !== false }, { icon: HeartHandshake, label: t('Match charts', 'गुण मिलान'), to: '/match', on: flags?.matching !== false },
    { icon: ScrollText, label: t('Reports', 'रिपोर्ट'), to: '/account/reports', on: flags?.ai !== false }, { icon: MessageCircle, label: t('Support', 'सहायता'), to: '/support', on: true },
  ].filter((q) => q.on)
  return (
    <Screen sky tab refresh={() => queryClient.refetchQueries({ type: 'active' })}>
      <Row>
        <View style={{ flex: 1 }}><T color={c.haze}>{t('Namaste', 'नमस्ते')}</T><T size="h1" numberOfLines={1}>{user ? user.fullName.split(' ')[0] : t('The sky right now', 'अभी का आकाश')}</T></View>
        {user ? <Tap accessibilityLabel={unread ? t('Notifications, new', 'सूचनाएँ, नई') : t('Notifications', 'सूचनाएँ')} onPress={() => router.push('/account/notifications')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Bell size={24} color={c.text} strokeWidth={1.7} />{unread && <View style={{ position: 'absolute', top: 11, right: 12, width: 9, height: 9, borderRadius: 5, backgroundColor: c.gold }} />}</Tap>
          : <Button kind="line" small title={t('Sign in', 'साइन इन')} onPress={() => router.push('/auth')} />}
      </Row>
      {site?.homepage.banner.enabled && !!site.homepage.banner.text && <Card onPress={site.homepage.banner.link ? () => openLink(site.homepage.banner.link!) : undefined} style={{ marginTop: 12, paddingVertical: 12, borderColor: c.gold }}><T bold size="small">{site.homepage.banner.text}</T></Card>}
      <Animated.View entering={FadeInDown.duration(500)}><Today /></Animated.View>
      {next && <Section title={t('Your next consultation', 'आपका अगला परामर्श')}><BookingCard b={next} onPress={() => router.push(`/booking/${next.id}`)} /></Section>}
      <Row style={{ marginTop: 24, gap: 8, alignItems: 'stretch' }}>{quick.map((q) => <Tap key={q.to} accessibilityLabel={q.label} onPress={() => router.push(q.to as never)} style={{ flex: 1, alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 4, borderRadius: 18, borderWidth: 1, borderColor: c.line, backgroundColor: c.ink }}><q.icon size={24} color={c.gold} strokeWidth={1.5} /><T size="tiny" bold center>{q.label}</T></Tap>)}</Row>
      <ForYou />
      <Section title={t('Sit down with an astrologer', 'ज्योतिषी से परामर्श')} action={t('See all', 'सभी देखें')} onAction={() => router.push('/explore')}>
        <Load q={services} rows={1} empty={<T color={c.haze}>{t('No consultations are open right now.', 'अभी कोई परामर्श उपलब्ध नहीं है।')}</T>}>{(all) => { const list = all.some((s) => s.featured) ? all.filter((s) => s.featured) : all; return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -GUTTER }} contentContainerStyle={{ gap: 14, paddingHorizontal: GUTTER }}>{list.map((s) => <ServiceCard key={s.id} s={s} width={Math.min(width * 0.72, 290)} />)}</ScrollView> }}</Load>
      </Section>
      {offers.length > 0 && <Section title={t('Offers', 'ऑफ़र')}><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -GUTTER }} contentContainerStyle={{ gap: 14, paddingHorizontal: GUTTER }}>{offers.map((b, i) => { const uri = imageUrl(b.imageUrl); return <Card key={i} onPress={() => openLink(b.link)} label={b.title} style={{ width: Math.min(width * 0.8, 340), padding: 0, overflow: 'hidden' }}>{uri && <Image source={uri} contentFit="cover" style={{ height: 130 }} accessible={false} />}<View style={{ padding: 16, gap: 6 }}><T size="h3">{b.title}</T>{!!b.text && <T size="small" color={c.haze}>{b.text}</T>}<T size="small" bold color={c.gold}>{b.button}</T></View></Card> })}</ScrollView></Section>}
      <Section title={t('From the reading room', 'पठन कक्ष से')} action={t('All articles', 'सभी लेख')} onAction={() => router.push('/articles')}>
        <Load q={latest} rows={2}>{(l) => (l.page.items.length ? <View style={{ gap: 12 }}>{l.page.items.slice(0, 3).map((a) => <ArticleRow key={a.id} a={a} />)}</View> : <T color={c.haze}>{t('The first articles are on their way.', 'पहले लेख जल्द आ रहे हैं।')}</T>)}</Load>
      </Section>
      {guide && <Section title={t('Your astrologer', 'आपके ज्योतिषी')}><Card style={{ gap: 12 }}><Row style={{ gap: 14 }}>{face && <Image source={face} style={{ width: 64, height: 64, borderRadius: 32 }} accessible={false} />}<View style={{ flex: 1 }}><T size="h3">{guide.name}</T><T size="small" color={c.haze}>{[guide.experienceYears ? t(`${guide.experienceYears} years`, `${guide.experienceYears} वर्ष`) : null, guide.languages].filter(Boolean).join('  ·  ')}</T></View></Row>{!!guide.bio && <T color={c.haze} numberOfLines={4}>{guide.bio}</T>}<Button kind="line" title={t('Contact us', 'संपर्क करें')} onPress={() => router.push('/support')} /></Card></Section>}
    </Screen>
  )
}
