import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router'
import { Check } from '@/ui/icons'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { z } from 'zod'
import { ApiError, get, message, post } from '@/lib/api'
import { queryClient } from '@/lib/client'
import { useDraft } from '@/lib/draft'
import { rupees, when } from '@/lib/format'
import { useGuest } from '@/lib/guest'
import { soldInApp } from '@/lib/pay'
import { placeName, useAstrologers, useServices } from '@/lib/queries'
import { useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import type { Booking, NewBooking, Service } from '@/lib/types'
import { contactSchema } from '@/lib/validate'
import { BirthForm } from '@/ui/BirthForm'
import { Button, Card, Confirm, Empty, Field, Line, Load, Problem, Row, Screen, T, failed, toast, type Ask } from '@/ui/kit'
import { SlotPicker, type Slot } from '@/ui/SlotPicker'
import { useTheme } from '@/ui/theme'

type Contact = z.infer<ReturnType<typeof contactSchema>>
type Step = 'time' | 'birth' | 'contact' | 'review'

function Flow({ s }: { s: Service }) {
  const t = useT(), c = useTheme(), lang = useSettings((x) => x.lang), user = useSession((x) => x.user), people = useAstrologers()
  const { birth, setBirth } = useDraft(), bookable = people.data?.filter((a) => a.bookable) ?? [], live = s.deliveryType === 'LIVE' && bookable.length > 0
  const steps: Step[] = live ? ['time', 'birth', 'contact', 'review'] : ['birth', 'contact', 'review']
  const [at, setAt] = useState(0), step = steps[at], [slot, setSlot] = useState<Slot | null>(null), [code, setCode] = useState(''), [coupon, setCoupon] = useState<{ code: string; price: number; discount: number } | null>(null), [ask, setAsk] = useState<Ask | null>(null)
  const [next, setNext] = useState('')
  const form = useForm<Contact>({ resolver: zodResolver(contactSchema()), defaultValues: { fullName: user?.fullName ?? '', email: user?.email ?? '', phone: user?.phone ?? '', qualification: '', question: '' } })
  const titles: Record<Step, string> = { time: t('Choose a time', 'समय चुनें'), birth: t('Birth details', 'जन्म विवरण'), contact: t('Contact and question', 'संपर्क और प्रश्न'), review: t('Check and confirm', 'जाँचें और पक्का करें') }

  // Back goes one step back, and leaves only from the first step.
  usePreventRemove(at > 0 && !next, () => setAt(at - 1))
  // The guard above has to be off before leaving, so the move waits for the next render.
  useEffect(() => { if (next) router.replace(next as never) }, [next])

  const check = useMutation({ mutationFn: () => get<{ price: number; discount: number }>('/public/coupon', { code: code.trim(), serviceId: s.id }), onSuccess: (r) => setCoupon({ code: code.trim(), ...r }), onError: (e) => { setCoupon(null); failed(e) } })
  const finish = (id: number) => {
    queryClient.invalidateQueries({ queryKey: ['me', 'bookings'] })
    setNext(`/pay/${id}`)
  }
  const book = useMutation({
    mutationFn: async () => {
      const v = form.getValues(), b = birth!
      const before = user ? new Set((queryClient.getQueryData<Booking[]>(['me', 'bookings']) ?? await get<Booking[]>('/me/bookings')).map((x) => x.id)) : null
      try {
        return await post<NewBooking>('/bookings', { serviceId: s.id, ...v, dateOfBirth: b.date, birthTime: b.time, birthPlace: placeName(b.place).slice(0, 190), ...slot, couponCode: coupon?.code })
      } catch (e) {
        // Either the answer was lost, or the phone's network sent the request twice and the second copy met the first (409).
        // Look for a booking of our own before letting anyone book again.
        if (e instanceof ApiError && (e.status === 0 || e.status === 409) && before) {
          const made = (await get<Booking[]>('/me/bookings').catch(() => [])).find((x) => !before.has(x.id) && x.serviceName === s.title)
          if (made) return { bookingId: made.id, bookingToken: '', serviceName: made.serviceName, paymentRequired: made.paymentStatus === 'PENDING' } as NewBooking
        }
        throw e
      }
    },
    onSuccess: async (r) => {
      if (!user && r.bookingToken) await useGuest.getState().add({ id: r.bookingId, token: r.bookingToken, serviceName: r.serviceName })
      finish(r.bookingId)
    },
    onError: (e) => {
      if (e instanceof ApiError && e.status === 409 && slot) { toast(message(e), true); setSlot(null); setAt(0); queryClient.invalidateQueries({ queryKey: ['slots'] }) }
      else if (e instanceof ApiError && e.status === 0 && !user) setAsk({ title: t('We are not sure this was booked', 'बुकिंग हुई या नहीं, निश्चित नहीं'), text: t('The connection dropped. The time may be held for 20 minutes. Check your email before booking again, or contact us.', 'कनेक्शन टूट गया। समय 20 मिनट तक रोका जा सकता है। फिर बुक करने से पहले ईमेल देखें या संपर्क करें।'), action: t('Contact us', 'संपर्क करें'), danger: false, run: () => router.push('/support') })
      else failed(e)
    },
  })

  if (people.isPending) return <Load q={people}>{() => null}</Load>
  if (people.isError && !people.data) return <Problem error={people.error} retry={() => people.refetch()} />
  const price = coupon?.price ?? s.price
  return (
    <View style={{ gap: 22 }}>
      <View style={{ gap: 10 }} accessibilityLabel={t(`Step ${at + 1} of ${steps.length}`, `चरण ${at + 1}, कुल ${steps.length}`)}><Row style={{ gap: 6 }}>{steps.map((x, i) => <View key={x} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= at ? c.gold : c.line }} />)}</Row><T color={c.haze}>{s.title}, {rupees(s.price)}</T><T size="h1">{titles[step]}</T></View>
      {step === 'time' && <><SlotPicker serviceId={s.id} astrologers={bookable} value={slot} onChange={setSlot} /><Button title={t('Continue', 'आगे बढ़ें')} disabled={!slot} onPress={() => setAt(1)} /></>}
      {step === 'birth' && <><T color={c.haze}>{t('The astrologer prepares your chart from these before you talk.', 'बातचीत से पहले ज्योतिषी इन्हीं से कुंडली तैयार करते हैं।')}</T><BirthForm initial={birth} action={t('Continue', 'आगे बढ़ें')} onSubmit={(b) => { setBirth(b); if (!form.getValues('fullName') && b.label) form.setValue('fullName', b.label); setAt(at + 1) }} /></>}
      {step === 'contact' && <>
        {!user && <Card style={{ gap: 10 }}><T>{t('Sign in first if you want to change or cancel this booking yourself later.', 'बाद में बुकिंग स्वयं बदलने या रद्द करने के लिए पहले साइन इन करें।')}</T><Button kind="line" small title={t('Sign in', 'साइन इन')} onPress={() => router.push('/auth')} /></Card>}
        {([['fullName', t('Full name', 'पूरा नाम'), { autoComplete: 'name' }], ['email', t('Email', 'ईमेल'), { autoComplete: 'email', keyboardType: 'email-address', autoCapitalize: 'none' }], ['phone', t('Phone or WhatsApp', 'फ़ोन या WhatsApp'), { autoComplete: 'tel', keyboardType: 'phone-pad' }], ['qualification', t('Education or work (optional)', 'शिक्षा या काम (वैकल्पिक)'), {}], ['question', t('What do you want to ask?', 'आप क्या पूछना चाहते हैं?'), { multiline: true, maxLength: 4000 }]] as const).map(([name, label, more]) => <Controller key={name} control={form.control} name={name} render={({ field, fieldState }) => <Field label={label} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} {...more} />} />)}
        <Button title={t('Continue', 'आगे बढ़ें')} onPress={form.handleSubmit(() => setAt(at + 1))} />
      </>}
      {step === 'review' && birth && <>
        <Card style={{ paddingVertical: 6 }}>
          <Line label={t('Consultation', 'परामर्श')} value={s.title} /><Line label={t('Length', 'अवधि')} value={`${s.duration} ${t('minutes', 'मिनट')}`} />
          <Line label={t('Time', 'समय')} value={slot ? when(slot.startsAt, lang) : t('We will contact you to arrange it', 'हम संपर्क कर तय करेंगे')} />
          {slot && <Line label={t('Astrologer', 'ज्योतिषी')} value={bookable.find((a) => a.id === slot.astrologerId)?.name ?? ''} />}
          <Line label={t('Born', 'जन्म')} value={`${birth.date.split('-').reverse().join('-')}, ${birth.time}\n${placeName(birth.place)}`} /><Line label={t('Contact', 'संपर्क')} value={`${form.getValues('fullName')}\n${form.getValues('email')}\n${form.getValues('phone')}`} />
          {coupon && <Line label={t('Discount', 'छूट')} value={`− ${rupees(coupon.discount)}`} />}<Line label={t('To pay', 'देय राशि')} value={rupees(price)} />
        </Card>
        {s.price > 0 && (coupon ? <Row style={{ justifyContent: 'space-between' }}><Row style={{ flex: 1 }}><Check size={18} color={c.leaf} /><T style={{ flex: 1 }}>{t(`Coupon ${coupon.code.toUpperCase()} applied`, `कूपन ${coupon.code.toUpperCase()} लागू`)}</T></Row><Button kind="text" small title={t('Remove', 'हटाएँ')} onPress={() => { setCoupon(null); setCode('') }} /></Row>
          : <Field label={t('Coupon code (optional)', 'कूपन कोड (वैकल्पिक)')} value={code} onChangeText={setCode} autoCapitalize="characters" autoCorrect={false} maxLength={40} right={<Button kind="text" small title={t('Apply', 'लागू करें')} disabled={!code.trim()} busy={check.isPending} onPress={() => check.mutate()} />} />)}
        <T size="small" color={c.haze}>{slot && price > 0 ? t('Your time is held for 20 minutes while you pay.', 'भुगतान के लिए आपका समय 20 मिनट तक सुरक्षित रहेगा।') : ''} {t('By booking you accept our terms and privacy policy.', 'बुक करके आप हमारी शर्तें और निजता नीति स्वीकार करते हैं।')}</T>
        <Button kind="gold" title={price > 0 ? t(`Book and pay ${rupees(price)}`, `बुक करें, ${rupees(price)}`) : t('Confirm booking', 'बुकिंग पक्की करें')} busy={book.isPending} onPress={() => { if (!book.isPending) book.mutate() }} />
      </>}
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </View>
  )
}

export default function Book() {
  const { slug } = useLocalSearchParams<{ slug: string }>(), t = useT(), q = useServices(), s = q.data?.find((x) => x.slug === slug)
  return <Screen back><Load q={q}>{() => (s && soldInApp(s) ? <Flow s={s} /> : <Empty title={t('This consultation is not available', 'यह परामर्श उपलब्ध नहीं है')} action={t('See consultations', 'परामर्श देखें')} onAction={() => router.replace('/explore')} />)}</Load></Screen>
}
