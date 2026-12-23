import { useMutation } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { post } from '@/lib/api'
import { queryClient } from '@/lib/client'
import { rupees, when } from '@/lib/format'
import { useAstrologers, useBookings, useServices } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { Button, Card, Confirm, Empty, Line, Load, Screen, Sheet, Status, T, failed, toast, type Ask } from '@/ui/kit'
import { SlotPicker, type Slot } from '@/ui/SlotPicker'
import { useTheme } from '@/ui/theme'

export default function BookingPage() {
  const id = Number(useLocalSearchParams<{ id: string }>().id), t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), q = useBookings(), services = useServices(), people = useAstrologers()
  const [ask, setAsk] = useState<Ask | null>(null), [moving, setMoving] = useState(false), [slot, setSlot] = useState<Slot | null>(null)
  const b = q.data?.find((x) => x.id === id), service = services.data?.find((s) => s.title === b?.serviceName), bookable = people.data?.filter((a) => a.bookable) ?? []
  const done = (m: string) => { setMoving(false); toast(m); queryClient.invalidateQueries({ queryKey: ['me', 'bookings'] }) }
  const cancel = useMutation({ mutationFn: () => post(`/me/bookings/${id}/cancel`), onSuccess: () => done(t('Booking cancelled', 'बुकिंग रद्द हुई')), onError: failed })
  const move = useMutation({ mutationFn: () => post(`/me/bookings/${id}/reschedule`, slot), onSuccess: () => done(t('Booking moved', 'समय बदल गया')), onError: (e) => { failed(e); setSlot(null); queryClient.invalidateQueries({ queryKey: ['slots'] }) } })
  const open = !!b && ['PENDING', 'CONFIRMED', 'NEEDS_RESCHEDULE'].includes(b.bookingStatus), late = !!b?.startsAt && b.bookingStatus !== 'NEEDS_RESCHEDULE' && Date.parse(b.startsAt) - Date.now() < 12 * 3_600_000
  return (
    <Screen back title={t('Booking', 'बुकिंग')} refresh={() => q.refetch()}>
      <Load q={q}>{() => (!b ? <Empty title={t('This booking was not found', 'यह बुकिंग नहीं मिली')} action={t('My bookings', 'मेरी बुकिंग')} onAction={() => router.replace('/bookings')} /> : (
        <View style={{ gap: 20 }}>
          <View style={{ gap: 10 }}><Status value={b.bookingStatus} /><T size="hero">{b.serviceName}</T><T size="h3" sans bold>{b.startsAt ? when(b.startsAt, lang) : t('Time to be arranged. We will contact you.', 'समय तय होना है। हम संपर्क करेंगे।')}</T></View>
          <Card style={{ paddingVertical: 6 }}><Line label={t('Booking', 'बुकिंग')} value={`#${b.id}`} />{!!b.astrologerName && <Line label={t('Astrologer', 'ज्योतिषी')} value={b.astrologerName} />}<Line label={t('Booked on', 'बुक किया')} value={when(b.createdAt, lang)} />{b.discount > 0 && <Line label={t('Discount', 'छूट')} value={rupees(b.discount)} />}<Line label={t('Amount', 'राशि')} value={rupees(b.price)} /><Line label={t('Payment', 'भुगतान')} value={<Status value={b.paymentStatus} />} /></Card>
          {b.bookingStatus === 'PENDING' && b.paymentStatus === 'PENDING' && <Button kind="gold" title={t(`Pay ${rupees(b.price)}`, `${rupees(b.price)} दें`)} onPress={() => router.push(`/pay/${b.id}`)} />}
          {open && (late ? <T color={c.haze}>{t('Less than 12 hours to go. To change or cancel now, please contact us.', '12 घंटे से कम बचे हैं। बदलने या रद्द करने के लिए संपर्क करें।')}</T> : <>
            {b.paymentStatus !== 'PENDING' && service && bookable.length > 0 && <Button kind="line" title={t('Change time', 'समय बदलें')} onPress={() => { setSlot(null); setMoving(true) }} />}
            <Button kind="danger" title={t('Cancel booking', 'बुकिंग रद्द करें')} busy={cancel.isPending} onPress={() => setAsk({ title: t('Cancel this booking?', 'बुकिंग रद्द करें?'), text: b.paymentStatus === 'PAID' ? t('Your refund will be reviewed under our refund policy.', 'धनवापसी नीति के अनुसार विचार होगा।') : t('The time will be released.', 'समय मुक्त हो जाएगा।'), action: t('Yes, cancel it', 'हाँ, रद्द करें'), run: () => cancel.mutate() })} />
          </>)}
          <Button kind="text" title={t('Get help', 'सहायता लें')} onPress={() => router.push('/support')} />
          <Sheet open={moving} onClose={() => setMoving(false)} title={t('Choose a new time', 'नया समय चुनें')}>{service && bookable.length > 0 && <View style={{ gap: 20 }}><SlotPicker serviceId={service.id} astrologers={bookable} value={slot} onChange={setSlot} /><Button title={t('Move booking', 'समय बदलें')} disabled={!slot} busy={move.isPending} onPress={() => move.mutate()} /></View>}</Sheet>
        </View>))}</Load>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  )
}
