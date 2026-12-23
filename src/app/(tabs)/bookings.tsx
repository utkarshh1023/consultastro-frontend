import { useQueries } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { HouseMark } from '@/astro/drawing'
import { queryClient } from '@/lib/client'
import { useGuest } from '@/lib/guest'
import { paymentStatus } from '@/lib/pay'
import { useBookings } from '@/lib/queries'
import { useSession } from '@/lib/session'
import { useT } from '@/lib/settings'
import type { Booking } from '@/lib/types'
import { BookingCard } from '@/ui/cards'
import { Button, Chip, Empty, Load, Row, Screen, Section, T } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

/** Bookings made on this phone without an account. Each is read with its own private token. */
function OnThisPhone({ hide }: { hide: number[] }) {
  const t = useT(), list = useGuest((s) => s.list).filter((b) => !hide.includes(b.id))
  const states = useQueries({ queries: list.map((b) => ({ queryKey: ['me', 'guest', b.id], queryFn: () => paymentStatus(b.id), staleTime: 0 })) })
  const known = states.flatMap((s) => (s.data ? [s.data] : []))
  if (!known.length) return null
  return <Section title={t('Booked on this phone', 'इस फ़ोन से बुकिंग')}><View style={{ gap: 12 }}>{known.map((b) => <BookingCard key={b.id} b={b} onPress={() => router.push(`/pay/${b.id}`)} />)}</View></Section>
}

export const upcoming = (b: Booking, now = Date.now()) => ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'NEEDS_RESCHEDULE'].includes(b.bookingStatus) && (!b.startsAt || Date.parse(b.endsAt ?? b.startsAt) > now)

export default function Bookings() {
  const t = useT(), c = useTheme(), user = useSession((s) => s.user), q = useBookings(), guests = useGuest((s) => s.list.length), [past, setPast] = useState(false)
  const art = <HouseMark houses={[1]} size={92} color={c.gold} />
  return (
    <Screen title={t('My bookings', 'मेरी बुकिंग')} tab refresh={() => queryClient.refetchQueries({ queryKey: ['me'], type: 'active' })}>
      {user ? <>
        <Row style={{ marginBottom: 18 }}><Chip label={t('Upcoming', 'आगामी')} on={!past} onPress={() => setPast(false)} /><Chip label={t('Past', 'पिछली')} on={past} onPress={() => setPast(true)} /></Row>
        <Load q={q}>{(all) => { const list = all.filter((b) => upcoming(b) !== past); return list.length ? <View style={{ gap: 12 }}>{list.map((b) => <BookingCard key={b.id} b={b} onPress={() => router.push(`/booking/${b.id}`)} />)}</View>
          : <Empty art={art} title={past ? t('Nothing here yet', 'अभी कुछ नहीं') : t('No consultation booked', 'कोई परामर्श बुक नहीं')} text={past ? t('Finished and cancelled bookings appear here.', 'पूरी और रद्द बुकिंग यहाँ दिखेंगी।') : t('Choose the subject closest to your question.', 'अपने प्रश्न के निकट विषय चुनें।')} action={past ? undefined : t('See consultations', 'परामर्श देखें')} onAction={() => router.push('/explore')} /> }}</Load>
      </> : !guests && <><Empty art={art} title={t('Your bookings live here', 'आपकी बुकिंग यहाँ रहेंगी')} text={t('Sign in to see bookings you made on the website or this app.', 'वेबसाइट या ऐप से की बुकिंग देखने के लिए साइन इन करें।')} action={t('Sign in', 'साइन इन')} onAction={() => router.push('/auth')} /><Button kind="line" title={t('See consultations', 'परामर्श देखें')} onPress={() => router.push('/explore')} style={{ alignSelf: 'center', minWidth: 200 }} /></>}
      <OnThisPhone hide={q.data?.map((b) => b.id) ?? []} />
      {!user && guests > 0 && <T color={c.haze} style={{ marginTop: 18 }}>{t('Sign in before booking to change or cancel a booking yourself.', 'बुकिंग स्वयं बदलने या रद्द करने के लिए, बुक करने से पहले साइन इन करें।')}</T>}
    </Screen>
  )
}
