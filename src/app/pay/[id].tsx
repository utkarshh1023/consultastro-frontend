import { useMutation, useQuery } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { CircleCheck, CircleX, Hourglass, ShieldCheck } from '@/ui/icons'
import { useEffect, useState } from 'react'
import { Platform, View } from 'react-native'
import Animated, { ZoomIn } from 'react-native-reanimated'
import { queryClient } from '@/lib/client'
import { rupees, when } from '@/lib/format'
import { pay, paymentMethods, paymentStatus } from '@/lib/pay'
import { allowed, askPermission } from '@/lib/push'
import { useSite } from '@/lib/queries'
import { useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import { Button, Card, Line, Load, Screen, Status, T, failed, tap } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

/** One page for the whole life of a payment. What it shows always comes from the server, never from the payment window. */
export default function Pay() {
  const id = Number(useLocalSearchParams<{ id: string }>().id), t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), user = useSession((s) => s.user), site = useSite().data?.site
  const [checking, setChecking] = useState(false), [polls, setPolls] = useState(0), [closed, setClosed] = useState(false), [offer, setOffer] = useState(false)
  const q = useQuery({ queryKey: ['me', 'guest', id], enabled: Number.isInteger(id) && id > 0, queryFn: () => paymentStatus(id), staleTime: 0 })
  const methods = useQuery({ queryKey: ['public', 'methods'], queryFn: paymentMethods })
  const b = q.data, owed = b?.paymentStatus === 'PENDING' && b.bookingStatus === 'PENDING', good = !!b && ['PAID', 'NOT_REQUIRED'].includes(b.paymentStatus) && ['CONFIRMED', 'NEEDS_RESCHEDULE'].includes(b.bookingStatus)
  const { refetch } = q

  // After the payment window closes, ask the server every three seconds for up to half a minute.
  useEffect(() => {
    if (!checking) return
    if (!owed || polls >= 10) { setChecking(false); return }
    const timer = setTimeout(() => { refetch().finally(() => setPolls((n) => n + 1)) }, polls ? 3000 : 0)
    return () => clearTimeout(timer)
  }, [checking, owed, polls, refetch])
  useEffect(() => {
    if (!good) return
    tap('good')
    queryClient.invalidateQueries({ queryKey: ['me', 'bookings'] })
    queryClient.invalidateQueries({ queryKey: ['me', 'payments'] })
    if (Platform.OS !== 'web' && user) allowed().then((on) => setOffer(!on)).catch(() => {})
  }, [good, user])

  const go = useMutation({
    mutationFn: (p: 'RAZORPAY' | 'STRIPE') => pay(id, p, { brand: site?.brand ?? 'consultASTRO', serviceName: b?.serviceName ?? '' }),
    onMutate: () => setClosed(false),
    onSuccess: (r) => { if (r === 'finished') { setPolls(0); setChecking(true) } else { setClosed(true); refetch() } },
    onError: (e) => { failed(e); refetch() },
  })
  const waited = !checking && polls >= 10 && owed
  return (
    <Screen back title={owed ? t('Payment', 'भुगतान') : t('Your booking', 'आपकी बुकिंग')} refresh={() => q.refetch()}>
      <Load q={q} rows={2}>{(d) => (
        <View style={{ gap: 20 }}>
          <View style={{ alignItems: 'center', gap: 10, paddingVertical: 10 }}>
            {good ? <Animated.View entering={ZoomIn.springify().damping(14)}><CircleCheck size={72} color={c.leaf} strokeWidth={1.2} /></Animated.View> : owed ? checking || waited ? <Hourglass size={60} color={c.gold} strokeWidth={1.2} /> : <ShieldCheck size={60} color={c.gold} strokeWidth={1.2} /> : <CircleX size={60} color={c.haze} strokeWidth={1.2} />}
            <T size="h1" center>{d.bookingStatus === 'NEEDS_RESCHEDULE' ? t('Paid. We need a new time.', 'भुगतान हुआ। नया समय चाहिए।') : good ? t('Your booking is confirmed', 'आपकी बुकिंग पक्की है') : checking ? t('Checking your payment', 'भुगतान जाँच रहे हैं') : waited ? t('Not confirmed yet', 'अभी पुष्टि नहीं हुई') : owed ? rupees(d.price) : d.bookingStatus === 'EXPIRED' ? t('The hold has ended', 'रोका समय समाप्त') : t('Booking details', 'बुकिंग विवरण')}</T>
            <T color={c.haze} center>{d.bookingStatus === 'NEEDS_RESCHEDULE' ? t('The time was released before the payment arrived. We will contact you to arrange another.', 'भुगतान पहुँचने से पहले समय छूट गया। नया समय तय करने हम संपर्क करेंगे।') : good ? t('A confirmation is on its way to your email.', 'पुष्टि आपके ईमेल पर भेजी जा रही है।') : checking ? t('Please keep this page open.', 'कृपया यह पृष्ठ खुला रखें।') : waited ? t('If money left your account it will be matched to this booking or returned by the bank. Please do not pay again before checking.', 'यदि पैसे कटे हैं तो वे इस बुकिंग से जुड़ेंगे या बैंक लौटाएगा। जाँचे बिना दोबारा भुगतान न करें।') : closed ? t('The payment was not completed. You have not lost your booking.', 'भुगतान पूरा नहीं हुआ। बुकिंग सुरक्षित है।') : owed ? t('You pay on the provider’s secure page. We never see your card or UPI details.', 'भुगतान सुरक्षित पृष्ठ पर होता है। हम कार्ड या UPI विवरण नहीं देखते।') : d.bookingStatus === 'EXPIRED' ? t('It was not paid in time, so the time was released. You were not charged.', 'समय पर भुगतान नहीं हुआ, इसलिए समय छूट गया। कोई राशि नहीं कटी।') : ''}</T>
          </View>
          <Card style={{ paddingVertical: 6 }}><Line label={t('Booking', 'बुकिंग')} value={`#${d.id}`} /><Line label={t('Consultation', 'परामर्श')} value={d.serviceName} /><Line label={t('Time', 'समय')} value={d.startsAt ? when(d.startsAt, lang) : t('To be arranged', 'तय होना है')} /><Line label={t('Amount', 'राशि')} value={rupees(d.price)} /><Line label={t('Status', 'स्थिति')} value={<Status value={d.bookingStatus} />} /></Card>
          {owed && (waited || checking ? <Button title={t('Check again', 'फिर जाँचें')} busy={checking} onPress={() => { setPolls(0); setChecking(true) }} /> : <View style={{ gap: 12 }}>
            {methods.data?.razorpay && <Button kind="gold" title={t('Pay with UPI, card or netbanking', 'UPI, कार्ड या नेटबैंकिंग से दें')} busy={go.isPending && go.variables === 'RAZORPAY'} disabled={go.isPending} onPress={() => go.mutate('RAZORPAY')} />}
            {methods.data?.stripe && <Button kind="line" title={t('International card', 'अंतरराष्ट्रीय कार्ड')} busy={go.isPending && go.variables === 'STRIPE'} disabled={go.isPending} onPress={() => go.mutate('STRIPE')} />}
            {methods.data && !methods.data.razorpay && !methods.data.stripe && <Card><T>{t('Online payment is not set up yet. Your request is saved; please contact us to complete it.', 'ऑनलाइन भुगतान अभी चालू नहीं है। अनुरोध सहेजा गया है; पूरा करने के लिए संपर्क करें।')}</T></Card>}
          </View>)}
          {good && offer && <Card style={{ gap: 10 }}><T size="h3">{t('Want a reminder?', 'याद दिलाएँ?')}</T><T color={c.haze}>{t('We can notify you an hour before, and if anything changes.', 'एक घंटा पहले और बदलाव होने पर सूचना देंगे।')}</T><Button title={t('Turn on notifications', 'सूचनाएँ चालू करें')} onPress={() => askPermission().then(() => setOffer(false))} /></Card>}
          {d.bookingStatus === 'EXPIRED' && <Button title={t('Choose a time again', 'फिर समय चुनें')} onPress={() => router.replace('/explore')} />}
          {!checking && <Button kind="line" title={t('Go to my bookings', 'मेरी बुकिंग देखें')} onPress={() => { router.dismissAll(); router.navigate('/bookings') }} />}
          <Button kind="text" title={t('Get help', 'सहायता लें')} onPress={() => router.push('/support')} />
        </View>)}</Load>
    </Screen>
  )
}
