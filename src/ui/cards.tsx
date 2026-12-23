import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { Clock, FileText } from '@/ui/icons'
import { View } from 'react-native'
import { HouseMark, housesFor } from '@/astro/drawing'
import { imageUrl } from '@/lib/config'
import { day, rupees, when } from '@/lib/format'
import { useSettings, useT } from '@/lib/settings'
import type { Article, Booking, Service } from '@/lib/types'
import { Card, Row, Status, T } from './kit'
import { useTheme } from './theme'

/** The owner's picture, or the chart with this subject's house lit. */
export function ServiceArt({ s, height, mark = 84 }: { s: Service; height: number; mark?: number }) {
  const c = useTheme(), uri = imageUrl(s.imageUrl)
  return (
    <View style={{ height, overflow: 'hidden' }}>
      <LinearGradient colors={c.isDark ? ['#2b1d6e', '#141a3c'] : ['#ffe6c4', '#dfe5fb']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}><HouseMark houses={housesFor(s)} size={mark} color={c.gold} /></LinearGradient>
      {uri && <Image source={uri} contentFit="cover" cachePolicy="memory-disk" transition={200} style={{ position: 'absolute', inset: 0 }} accessible={false} />}
    </View>
  )
}

export function Price({ s, size = 'h3' }: { s: Service; size?: 'h2' | 'h3' }) {
  const c = useTheme(), t = useT()
  return <Row style={{ gap: 8 }}><T size={size} sans bold>{s.price ? rupees(s.price) : t('Free', 'निःशुल्क')}</T>{s.discountPercent > 0 && <T size="small" color={c.haze} style={{ textDecorationLine: 'line-through' }}>{rupees(s.listPrice)}</T>}</Row>
}

export function ServiceCard({ s, width }: { s: Service; width?: number }) {
  const c = useTheme(), t = useT()
  return (
    <Card onPress={() => router.push(`/services/${s.slug}`)} label={`${s.title}, ${rupees(s.price)}, ${s.duration} ${t('minutes', 'मिनट')}`} style={{ width, padding: 0, overflow: 'hidden' }}>
      <ServiceArt s={s} height={124} />
      <View style={{ padding: 16, gap: 6, flex: 1 }}>
        <T size="h3" numberOfLines={2}>{s.title}</T>
        <T size="small" color={c.haze} numberOfLines={2} style={{ flex: 1 }}>{s.description}</T>
        <Row style={{ justifyContent: 'space-between', marginTop: 6 }}><Price s={s} /><Row style={{ gap: 5 }}>{s.deliveryType === 'LIVE' ? <Clock size={14} color={c.haze} /> : <FileText size={14} color={c.haze} />}<T size="small" color={c.haze}>{s.deliveryType === 'LIVE' ? `${s.duration} ${t('min', 'मिनट')}` : t('Report', 'रिपोर्ट')}</T></Row></Row>
      </View>
    </Card>
  )
}

export function ArticleRow({ a }: { a: Article }) {
  const c = useTheme(), t = useT(), lang = useSettings((s) => s.lang), uri = imageUrl(a.coverUrl)
  return (
    <Card onPress={() => router.push(`/articles/${a.slug}`)} label={a.title} style={{ flexDirection: 'row', gap: 14, padding: 14 }}>
      <View style={{ flex: 1, gap: 4 }}>
        <T size="h3" numberOfLines={3}>{a.title}</T>
        {a.excerpt && <T size="small" color={c.haze} numberOfLines={2}>{a.excerpt}</T>}
        <T size="tiny" color={c.gold} style={{ marginTop: 4 }}>{[a.category, day(a.publishedAt, lang), `${Math.max(1, a.readMinutes)} ${t('min read', 'मिनट')}`].filter(Boolean).join('  ·  ')}</T>
      </View>
      {uri && <Image source={uri} contentFit="cover" cachePolicy="memory-disk" style={{ width: 84, height: 84, borderRadius: 12 }} accessible={false} />}
    </Card>
  )
}

export function BookingCard({ b, onPress }: { b: Pick<Booking, 'id' | 'serviceName' | 'startsAt' | 'bookingStatus' | 'price' | 'paymentStatus'> & { astrologerName?: string | null }; onPress: () => void }) {
  const c = useTheme(), t = useT(), lang = useSettings((s) => s.lang)
  return (
    <Card onPress={onPress} label={`${b.serviceName}, #${b.id}`} style={{ gap: 6 }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}><T size="h3" style={{ flex: 1 }}>{b.serviceName}</T><Status value={b.bookingStatus} /></Row>
      <T bold>{b.startsAt ? when(b.startsAt, lang) : t('Time to be arranged', 'समय तय होना है')}</T>
      <T size="small" color={c.haze}>{[b.astrologerName, `#${b.id}`, rupees(b.price)].filter(Boolean).join('  ·  ')}</T>
    </Card>
  )
}
