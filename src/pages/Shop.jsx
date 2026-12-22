import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { get, message, post } from '../lib/api'
import { useApp, useSeo } from '../lib/app'
import { useAstrologers, useServices } from '../lib/data'
import { day, indiaDate, rupees, when, words } from '../lib/format'
import HouseMark from '../ui/HouseMark'
import { Area, Button, Empty, Input, Load, Loading, PageHead, Problem, Status, cx } from '../ui/kit'


function Price({ s }) {
  return <span className="whitespace-nowrap">{s.discountPercent > 0 && <s className="mr-2 text-haze">{rupees(s.listPrice)}</s>}<b className="text-2xl">{rupees(s.price)}</b>{s.priceUsd != null && <span className="ml-2 text-haze">${s.priceUsd}</span>}</span>
}

export function Services() {
  const { t } = useApp()
  const q = useServices()
  useSeo({ title: t('Consultations', 'परामर्श'), jsonLd: q.data && { '@context': 'https://schema.org', '@graph': q.data.map((s) => ({ '@type': 'Service', name: s.title, description: s.description, offers: { '@type': 'Offer', price: s.price, priceCurrency: 'INR' } })) } })
  return (
    <>
      <PageHead title={t('Consultations with a person, not a template', 'सीधे ज्योतिषी से परामर्श')}>{t('Choose the subject closest to your question. You will share your birth details while booking.', 'अपने प्रश्न के सबसे निकट विषय चुनें। जन्म विवरण बुकिंग में भरें।')}</PageHead>
      <div className="wrap py-12"><Load q={q} empty={<Empty title={t('No consultations are open right now', 'अभी कोई परामर्श उपलब्ध नहीं है')} />}>{(all) => [...new Set(all.map((s) => s.category))].map((c) => (
        <section key={c} className="mb-14"><h2 className="mb-2 text-2xl">{c}</h2>
          {all.filter((s) => s.category === c).map((s) => (
            <article key={s.id} className="grid items-center gap-6 border-t border-line py-7 md:grid-cols-[auto_1fr_auto]">
              {s.imageUrl?.startsWith('/api/') || s.imageUrl?.startsWith('https://') ? <img src={s.imageUrl} alt="" loading="lazy" className="h-32 w-full rounded-lg object-cover md:w-48" /> : <HouseMark service={s} className="w-24 text-gold md:w-28" />}
              <div><h3 className="text-2xl">{s.title}</h3><p className="mt-1 max-w-2xl text-haze">{s.description}</p><p className="mt-2 text-haze">{s.deliveryType === 'REPORT' ? t('Written report', 'लिखित रिपोर्ट') : `${s.duration} ${t('minutes, live', 'मिनट, लाइव')}`}</p></div>
              <div className="flex items-center gap-5 md:flex-col md:items-end"><Price s={s} /><Button to={`/booking/${s.id}`}>{t('Book', 'बुक करें')}</Button></div>
            </article>))}
        </section>))}</Load></div>
    </>
  )
}

export function Pricing() {
  const { t, site } = useApp()
  const q = useServices()
  useSeo({ title: t('Pricing', 'शुल्क') })
  return (
    <>
      <PageHead title={t('What things cost', 'शुल्क')}>{t('Kundli, dasha and compatibility calculations are free. You pay only for time with an astrologer.', 'कुंडली, दशा और गुण मिलान निःशुल्क हैं। शुल्क केवल ज्योतिषी के समय का है।')}</PageHead>
      <div className="wrap max-w-4xl py-12">
        <Load q={q}>{(all) => <table className="w-full text-left"><thead className="border-b border-gold/50 text-haze"><tr><th className="py-3 font-medium">{t('Consultation', 'परामर्श')}</th><th className="font-medium">{t('Length', 'अवधि')}</th><th className="text-right font-medium">{t('Price', 'शुल्क')}</th></tr></thead><tbody>{all.map((s) => <tr key={s.id} className="border-b border-line"><td className="py-4"><a className="link" href={`/booking/${s.id}`}>{s.title}</a></td><td>{s.deliveryType === 'REPORT' ? t('Written', 'लिखित') : `${s.duration} ${t('min', 'मिनट')}`}</td><td className="text-right"><Price s={s} /></td></tr>)}</tbody></table>}</Load>
        {site.refundPolicy && <div className="mt-12"><h2 className="text-2xl">{t('Refunds', 'धनवापसी')}</h2><p className="mt-3 whitespace-pre-line text-haze">{site.refundPolicy}</p></div>}
      </div>
    </>
  )
}


export function Astrologers() {
  const { t } = useApp()
  const q = useAstrologers()
  useSeo({ title: t('Our astrologers', 'हमारे ज्योतिषी') })
  return (
    <>
      <PageHead title={t('Our astrologers', 'हमारे ज्योतिषी')} />
      <div className="wrap py-12"><Load q={q} empty={<Empty title={t('Profiles are being prepared', 'परिचय तैयार हो रहे हैं')}>{t('You can still book a consultation and we will arrange the time with you.', 'आप परामर्श बुक कर सकते हैं, समय हम आपसे तय करेंगे।')}<Button to="/services" className="mt-5">{t('See consultations', 'परामर्श देखें')}</Button></Empty>}>{(l) => l.map((a) => (
        <article key={a.id} className="grid gap-6 border-b border-line py-8 md:grid-cols-[10rem_1fr]">
          {a.photoUrl ? <img src={a.photoUrl} alt={a.name} className="aspect-square w-40 rounded-lg object-cover" /> : <span className="grid aspect-square w-40 place-items-center rounded-lg bg-dusk font-display text-5xl text-gold" aria-hidden>{a.name[0]}</span>}
          <div><h2 className="text-2xl">{a.name}</h2><p className="text-haze">{[a.experienceYears && t(`${a.experienceYears} years of practice`, `${a.experienceYears} वर्ष का अनुभव`), a.languages, a.specialities].filter(Boolean).join('. ')}</p><p className="mt-3 max-w-2xl whitespace-pre-line">{a.bio}</p><Button to="/services" kind="line" className="mt-4">{t('Book a consultation', 'परामर्श बुक करें')}</Button></div>
        </article>))}</Load></div>
    </>
  )
}

export function SlotPicker({ serviceId, astrologers, value, onChange }) {
  const { t, lang } = useApp()
  const [who, setWho] = useState(String(astrologers[0].id)), [date, setDate] = useState(indiaDate(1))
  const q = useQuery({ queryKey: ['slots', serviceId, who, date], queryFn: () => get('/public/slots', { serviceId, astrologerId: who, date }), staleTime: 0 })
  const change = (fn) => (v) => { fn(v); onChange(null) }
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="mb-1 block font-medium">{t('Astrologer', 'ज्योतिषी')}</span><select className="field" value={who} onChange={(e) => change(setWho)(e.target.value)}>{astrologers.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>
        <Input label={t('Date', 'तिथि')} type="date" min={indiaDate()} max={indiaDate(89)} value={date} onChange={(e) => e.target.value && change(setDate)(e.target.value)} />
      </div>
      <div className="mt-4 min-h-16">
        {q.isPending ? <p className="text-haze">{t('Checking times…', 'समय देखा जा रहा है…')}</p> : q.isError ? <Problem error={q.error} retry={q.refetch} /> : q.data.length === 0 ? <p className="text-haze">{t('No free times on this day. Try another date.', 'इस दिन समय खाली नहीं है। दूसरी तिथि चुनें।')}</p>
          : <div className="flex flex-wrap gap-2" role="group" aria-label={t('Free times', 'खाली समय')}>{q.data.map((s) => <button key={s} type="button" aria-pressed={value?.startsAt === s} onClick={() => onChange({ startsAt: s, astrologerId: Number(who) })} className={cx('min-h-11 rounded-md border px-4', value?.startsAt === s ? 'border-gold bg-gold/15 text-gold' : 'border-line hover:border-gold')}>{new Date(s).toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit' })}</button>)}</div>}
        <p className="mt-2 text-[.95rem] text-haze">{t('Times are shown in your timezone', 'समय आपके क्षेत्र के अनुसार')}: {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
      </div>
    </div>
  )
}

const remember = (b) => { try { sessionStorage.setItem('booking', JSON.stringify(b)) } catch { /* the status page then asks the visitor to check their email */ } }
const recall = () => { try { return JSON.parse(sessionStorage.getItem('booking')) } catch { return null } }

function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve()
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = () => no(new Error('blocked')); document.head.append(s) })
}

const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(120), email: z.email('Enter a valid email'), phone: z.string().regex(/^\+?[0-9 ()-]{7,20}$/, 'Enter a valid phone number'),
  dateOfBirth: z.string().min(1, 'Enter the birth date'), birthTime: z.string().min(1, 'Enter the birth time'), birthPlace: z.string().trim().min(2, 'Enter the birthplace').max(190), question: z.string().trim().min(5, 'Tell us what you would like to discuss').max(4000),
})

export function Booking() {
  const { id } = useParams()
  const { t, user, site } = useApp()
  const go = useNavigate()
  const services = useServices(), people = useAstrologers(), methods = useQuery({ queryKey: ['public', 'methods'], queryFn: () => get('/payment/methods') })
  const s = services.data?.find((x) => x.id === Number(id))
  const [slot, setSlot] = useState(null), [code, setCode] = useState(''), [coupon, setCoupon] = useState(null), [made, setMade] = useState(null), [paying, setPaying] = useState('')
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(schema) })
  useEffect(() => { if (user && !isDirty) reset({ fullName: user.role === 'CUSTOMER' ? user.fullName : '', email: user.role === 'CUSTOMER' ? user.email : '', phone: user.phone || '' }) }, [user, reset, isDirty])
  useSeo({ title: s?.title })
  const apply = useMutation({ mutationFn: () => get('/public/coupon', { code, serviceId: id }), onSuccess: (r) => setCoupon({ ...r, code }), onError: (e) => { setCoupon(null); toast.error(message(e)) } })
  const create = useMutation({
    mutationFn: (v) => post('/bookings', { ...v, serviceId: Number(id), couponCode: coupon?.code, ...slot }),
    onSuccess: (r) => { remember(r); if (r.paymentRequired) { setMade(r); window.scrollTo(0, 0) } else go('/payment-result') },
    onError: (e) => toast.error(message(e)),
  })

  async function pay(provider) {
    setPaying(provider)
    try {
      const o = await post('/payment/create-order', { bookingId: made.bookingId, bookingToken: made.bookingToken, provider })
      if (provider === 'STRIPE') { location.assign(o.url); return }
      await loadRazorpay()
      new window.Razorpay({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: site.brand, description: made.serviceName, prefill: { name: o.name, email: o.email, contact: o.phone }, theme: { color: '#6d56c9' },
        // The server checks the signature. If this call is lost, the result page asks Razorpay directly.
        handler: async (r) => { await post('/payment/verify', { razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature }).catch(() => {}); go('/payment-result') },
        modal: { ondismiss: () => setPaying('') },
      }).open()
    } catch (e) {
      toast.error(e.message === 'blocked' ? t('The payment window was blocked. Turn off blockers for this page and try again.', 'भुगतान विंडो ब्लॉक हुई। ब्लॉकर बंद करके फिर कोशिश करें।') : message(e))
      setPaying('')
    }
  }

  if (services.isPending || people.isPending) return <Loading />
  if (services.isError) return <div className="wrap py-16"><Problem error={services.error} retry={services.refetch} /></div>
  if (!s) return <Empty title={t('This consultation is not available', 'यह परामर्श उपलब्ध नहीं है')}><Button to="/services" className="mt-4">{t('See consultations', 'परामर्श देखें')}</Button></Empty>
  const bookable = (people.data || []).filter((a) => a.bookable), needSlot = s.deliveryType === 'LIVE' && bookable.length > 0
  const e = (k) => errors[k]?.message

  if (made) return (
    <div className="wrap max-w-2xl py-14">
      <h1 className="!text-4xl">{t('Complete your payment', 'भुगतान पूरा करें')}</h1>
      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-y border-line py-6"><dt className="text-haze">{t('Booking', 'बुकिंग')}</dt><dd>#{made.bookingId}</dd><dt className="text-haze">{t('Consultation', 'परामर्श')}</dt><dd>{made.serviceName}</dd>{slot && <><dt className="text-haze">{t('Time', 'समय')}</dt><dd>{when(slot.startsAt)}</dd></>}<dt className="text-haze">{t('Amount', 'राशि')}</dt><dd className="text-xl font-semibold">{rupees(made.servicePrice)}{made.priceUsd != null && ` / $${made.priceUsd}`}</dd></dl>
      {slot && <p className="mt-4 text-gold">{t('This time is held for you until', 'यह समय आपके लिए सुरक्षित है')} {new Date(made.holdUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        {methods.data?.razorpay && <Button busy={paying === 'RAZORPAY'} disabled={!!paying} onClick={() => pay('RAZORPAY')}>{t('Pay in rupees (UPI, card, netbanking)', 'रुपये में भुगतान (UPI, कार्ड)')}</Button>}
        {methods.data?.stripe && made.priceUsd != null && <Button kind="line" busy={paying === 'STRIPE'} disabled={!!paying} onClick={() => pay('STRIPE')}>{t('Pay in US dollars (international card)', 'डॉलर में भुगतान')}</Button>}
      </div>
      {methods.data && !methods.data.razorpay && !(methods.data.stripe && made.priceUsd != null) && <p className="mt-4">{t('Online payment is not switched on yet. Your request is saved and we will contact you.', 'ऑनलाइन भुगतान अभी चालू नहीं है। आपका अनुरोध सुरक्षित है, हम संपर्क करेंगे।')}</p>}
    </div>
  )
  return (
    <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_20rem]">
      <form noValidate className="max-w-2xl space-y-10" onSubmit={handleSubmit((v) => { if (needSlot && !slot) { toast.error(t('Choose a time first', 'पहले समय चुनें')); return } create.mutate(v) })}>
        <h1 className="!text-4xl">{s.title}</h1>
        {needSlot && <fieldset><legend className="mb-4 font-display text-2xl">{t('When', 'कब')}</legend><SlotPicker serviceId={s.id} astrologers={bookable} value={slot} onChange={setSlot} /></fieldset>}
        <fieldset className="grid gap-4 sm:grid-cols-2"><legend className="mb-4 font-display text-2xl">{t('About you', 'आपका विवरण')}</legend>
          <Input label={t('Full name', 'पूरा नाम')} autoComplete="name" error={e('fullName')} {...register('fullName')} /><Input label={t('Phone, with country code', 'फ़ोन (देश कोड सहित)')} type="tel" autoComplete="tel" error={e('phone')} {...register('phone')} />
          <Input className="sm:col-span-2" label={t('Email', 'ईमेल')} type="email" autoComplete="email" error={e('email')} {...register('email')} />
        </fieldset>
        <fieldset className="grid gap-4 sm:grid-cols-2"><legend className="mb-4 font-display text-2xl">{t('Birth details', 'जन्म विवरण')}</legend>
          <Input label={t('Birth date', 'जन्म तिथि')} type="date" max={new Date().toISOString().slice(0, 10)} error={e('dateOfBirth')} {...register('dateOfBirth')} /><Input label={t('Birth time', 'जन्म समय')} type="time" error={e('birthTime')} {...register('birthTime')} />
          <Input className="sm:col-span-2" label={t('Birthplace', 'जन्म स्थान')} error={e('birthPlace')} {...register('birthPlace')} />
          <Area className="sm:col-span-2" label={t('What would you like to discuss?', 'आप किस विषय पर बात करना चाहते हैं?')} error={e('question')} {...register('question')} />
        </fieldset>
        <Button type="submit" busy={create.isPending} className="w-full sm:w-auto">{t('Continue to payment', 'भुगतान पर जाएँ')}</Button>
        {!user && <p className="text-haze">{t('You can book without an account. Sign in first if you want this booking in your dashboard.', 'बिना खाते के भी बुक कर सकते हैं। डैशबोर्ड में देखने के लिए पहले साइन इन करें।')}</p>}
      </form>
      <aside className="panel self-start p-6 lg:sticky lg:top-24">
        <p className="text-haze">{s.description}</p>
        <div className="mt-5 flex gap-2"><input aria-label={t('Coupon code', 'कूपन कोड')} className="field uppercase" placeholder={t('Coupon', 'कूपन')} value={code} onChange={(x) => { setCode(x.target.value); setCoupon(null) }} /><Button kind="line" disabled={!code.trim()} busy={apply.isPending} onClick={() => apply.mutate()}>{t('Apply', 'लगाएँ')}</Button></div>
        <dl className="mt-5 space-y-1 border-t border-line pt-4">{[[t('Price', 'शुल्क'), rupees(s.price)], coupon && [t('Coupon', 'कूपन'), `−${rupees(coupon.discount)}`], [t('To pay', 'कुल'), rupees(coupon ? coupon.price : s.price)]].filter(Boolean).map(([a, b]) => <div key={a} className="flex justify-between last:text-xl last:font-semibold"><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        {site.bookingPolicy && <p className="mt-4 text-[.95rem] whitespace-pre-line text-haze">{site.bookingPolicy}</p>}
      </aside>
    </div>
  )
}

export function PaymentResult() {
  const { t, lang, user } = useApp()
  const [params] = useSearchParams()
  const [b] = useState(recall)
  const q = useQuery({ queryKey: ['payment-status', b?.bookingId], enabled: !!b, queryFn: () => post('/payment/status', { bookingId: b.bookingId, bookingToken: b.bookingToken }), refetchInterval: (x) => (x.state.data?.paymentStatus === 'PENDING' && x.state.dataUpdateCount < 12 && !params.get('cancelled') ? 4000 : false), staleTime: 0 })
  useSeo({ title: t('Booking status', 'बुकिंग स्थिति'), noindex: true })
  if (!b) return <Empty title={t('Your booking is safe', 'आपकी बुकिंग सुरक्षित है')}>{t('This page no longer has its reference. Check your dashboard, or write to us with your email address.', 'इस पेज का संदर्भ उपलब्ध नहीं है। डैशबोर्ड देखें या हमें लिखें।')}</Empty>
  return <div className="wrap max-w-2xl py-16"><Load q={q}>{(s) => {
    const ok = ['PAID', 'NOT_REQUIRED'].includes(s.paymentStatus)
    return <>
      <h1 className="!text-4xl">{ok ? t('Your consultation is booked', 'आपका परामर्श बुक हो गया') : params.get('cancelled') ? t('Payment was not completed', 'भुगतान पूरा नहीं हुआ') : t('Waiting for your payment to be confirmed', 'भुगतान की पुष्टि की प्रतीक्षा')}</h1>
      <p className="mt-4 text-lg text-haze">{s.bookingStatus === 'NEEDS_RESCHEDULE' ? t('Your payment arrived after the held time ran out, so we will contact you to agree a new one.', 'भुगतान देर से मिला, इसलिए नया समय तय करने के लिए हम संपर्क करेंगे।') : ok ? t('Keep the booking number for any question.', 'किसी भी प्रश्न के लिए बुकिंग संख्या रखें।') : t('If money left your account it will be matched automatically. Do not pay twice.', 'यदि राशि कट गई है तो अपने आप मिलान होगा। दोबारा भुगतान न करें।')}</p>
      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-y border-line py-6"><dt className="text-haze">{t('Booking', 'बुकिंग')}</dt><dd>#{s.id}</dd><dt className="text-haze">{t('Consultation', 'परामर्श')}</dt><dd>{s.serviceName}</dd>{s.startsAt && <><dt className="text-haze">{t('Time', 'समय')}</dt><dd>{when(s.startsAt, lang)}</dd></>}<dt className="text-haze">{t('Amount', 'राशि')}</dt><dd>{rupees(s.price)}</dd><dt className="text-haze">{t('Status', 'स्थिति')}</dt><dd><Status value={s.bookingStatus}>{words(s.bookingStatus)}</Status></dd></dl>
      <div className="mt-6 flex gap-3">{!ok && <Button busy={q.isFetching} onClick={() => q.refetch()}>{t('Check again', 'फिर जाँचें')}</Button>}<Button kind="line" to={user ? '/dashboard/bookings' : '/'}>{user ? t('My bookings', 'मेरी बुकिंग') : t('Home', 'मुखपृष्ठ')}</Button></div>
    </>
  }}</Load><p className="sr-only">{day(new Date())}</p></div>
}
