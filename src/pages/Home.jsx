import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { get } from '../lib/api'
import { useApp, useSeo } from '../lib/app'
import { day, rupees } from '../lib/format'
import { HOUSES, NAKSHATRAS, PLANETS, SIGNS, name } from '../lib/jyotish'
import Sky from '../sky/Sky'
import { Button, Tabs } from '../ui/kit'

const HI = { 'Decode Your Destiny.': 'अपने भाग्य को समझें।', 'Understand Your Universe.': 'अपने ब्रह्मांड को जानें।', 'Ancient Vedic Wisdom Meets Artificial Intelligence.': 'प्राचीन वैदिक ज्ञान और कृत्रिम बुद्धिमत्ता का संगम।', 'Generate Your Kundli': 'कुंडली बनाएँ', 'Explore AI Astrology': 'AI ज्योतिष देखें', 'Book Expert Consultation': 'विशेषज्ञ से परामर्श' }

function Hero() {
  const { homepage: { hero }, lang, t } = useApp()
  const h = (s) => t(s, HI[s])
  return (
    <section className="relative isolate min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-gradient-to-br from-night via-night to-dusk">
      {hero.backgroundUrl && <img src={hero.backgroundUrl} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-50" />}
      {hero.show3d && <div className="absolute inset-0 -z-10 max-lg:bottom-auto max-lg:h-[52dvh]"><Sky mode="orbits" hero lang={lang} /></div>}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/40 to-transparent lg:bg-gradient-to-r lg:from-night/90 lg:via-night/20" />
      <div className="wrap flex min-h-[calc(100dvh-4.5rem)] flex-col justify-center py-12 max-lg:justify-end">
        <div className="max-w-[40rem]">
          <h1 className="text-gold [text-shadow:0_0_42px_rgb(220_193_137/.45)] !text-[clamp(2.15rem,3.9vw,3.3rem)]">{h(hero.title)}<br />{h(hero.titleAccent)}</h1>
          <p className="mt-5 text-xl">{h(hero.subtitle)}</p>
          <div className="mt-8 flex flex-wrap gap-3">{hero.ctas?.map((c, i) => <Button key={c.to + c.label} to={c.to} kind={i ? 'line' : 'gold'}>{h(c.label)}</Button>)}</div>
          {hero.show3d && <p className="mt-8 text-haze">{t(`Every planet is drawn at its true place in orbit on ${day(new Date())}. Distances are compressed.`, `हर ग्रह ${day(new Date(), 'hi')} की वास्तविक कक्षीय स्थिति में है। दूरियाँ संक्षिप्त हैं।`)}</p>}
        </div>
      </div>
    </section>
  )
}

function Explorer() {
  const { t, lang } = useApp()
  const [mode, setMode] = useState('planets')
  const [pick, setPick] = useState({ planets: 'Moon', signs: null, nakshatras: null, houses: 0 })
  const [ref] = useState(() => new Date())
  const [asc, setAsc] = useState(0)
  const sel = pick[mode]
  const card = useMemo(() => {
    if (sel == null) return null
    if (mode === 'planets') { const p = PLANETS[sel]; return [name(p, lang), t(p.note, p.noteHi), lang === 'hi' ? '' : `${p.sa} (${p.hi})`] }
    if (mode === 'signs') { const s = SIGNS[sel]; return [name(s, lang), t(s.note, s.noteHi), lang === 'hi' ? '' : `${s.sa} (${s.hi}), ${s.element}`] }
    if (mode === 'nakshatras') { const n = NAKSHATRAS[sel]; return [name(n, lang), t(n.note, ''), `${t('Ruled by', 'स्वामी')} ${name(PLANETS[n.lord], lang)}`] }
    return [t(`House ${sel + 1}`, `भाव ${sel + 1}`), t(HOUSES[sel].note, HOUSES[sel].noteHi), `${t('In', 'राशि')} ${name(SIGNS[(sel + asc) % 12], lang)}`]
  }, [mode, sel, lang, t, asc])
  const items = mode === 'planets' ? Object.keys(PLANETS).map((k) => [k, name(PLANETS[k], lang)]) : mode === 'signs' ? SIGNS.map((s, i) => [i, name(s, lang)]) : mode === 'nakshatras' ? NAKSHATRAS.map((n, i) => [i, name(n, lang)]) : HOUSES.map((_, i) => [i, t(`House ${i + 1}`, `भाव ${i + 1}`)])
  return (
    <section className="border-t border-line bg-gradient-to-b from-dusk/60 to-night py-20">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.35fr]">
        <div>
          <h2>{t('The sky over your head, right now', 'इस क्षण का आकाश')}</h2>
          <p className="mt-4 text-haze">{t('Earth sits at the centre, as in a Kundli. Turn the wheel, then select a graha, sign, star or house.', 'कुंडली की तरह पृथ्वी केंद्र में है। चक्र घुमाएँ और कोई ग्रह, राशि, नक्षत्र या भाव चुनें।')}</p>
          <div className="mt-6"><Tabs label={t('Show', 'दिखाएँ')} value={mode} onChange={setMode} options={[['planets', t('9 grahas', '9 ग्रह')], ['signs', t('12 signs', '12 राशियाँ')], ['nakshatras', t('27 nakshatras', '27 नक्षत्र')], ['houses', t('12 houses', '12 भाव')]]} /></div>
          <label className="mt-5 block"><span className="mb-1 block text-haze">{t('Choose from a list', 'सूची से चुनें')}</span><select className="field" value={sel ?? ''} onChange={(e) => setPick({ ...pick, [mode]: mode === 'planets' ? e.target.value : e.target.value === '' ? null : Number(e.target.value) })}>{sel == null && <option value="">–</option>}{items.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          {mode === 'houses' && <label className="mt-4 block"><span className="mb-1 block text-haze">{t('Lagna (first house) in', 'लग्न राशि')}</span><select className="field" value={asc} onChange={(e) => setAsc(Number(e.target.value))}>{SIGNS.map((s, i) => <option key={s.en} value={i}>{name(s, lang)}</option>)}</select></label>}
          {card && <div className="mt-6 border-l-2 border-gold pl-5" aria-live="polite"><h3 className="text-2xl">{card[0]}</h3>{card[2] && <p className="text-haze">{card[2]}</p>}<p className="mt-2 text-lg">{card[1]}</p></div>}
          <Button to="/kundli" className="mt-8">{t('See where they were at your birth', 'अपने जन्म के समय की स्थिति देखें')}</Button>
        </div>
        <div className="h-[26rem] [mask-image:radial-gradient(closest-side,black_82%,transparent)] md:h-[38rem]"><Sky mode={mode} date={ref} selected={sel} onSelect={(v) => setPick((p) => ({ ...p, [mode]: v }))} lang={lang} firstSign={asc} /></div>
      </div>
    </section>
  )
}

function Featured() {
  const { t } = useApp()
  const q = useQuery({ queryKey: ['public', 'services'], queryFn: () => get('/services') })
  const list = (q.data || []).filter((s) => s.featured).slice(0, 4)
  if (!list.length) return null
  return (
    <section className="py-20"><div className="wrap">
      <h2>{t('Sit with an astrologer', 'ज्योतिषी से बात करें')}</h2>
      <ul className="mt-8">{list.map((s) => (
        <li key={s.id} className="grid items-center gap-x-8 gap-y-2 border-t border-line py-6 last:border-b md:grid-cols-[1.1fr_1.6fr_auto_auto]">
          <h3 className="text-2xl">{s.title}</h3><p className="text-haze">{s.description}</p>
          <p className="whitespace-nowrap"><b className="text-xl">{rupees(s.price)}</b> <span className="text-haze">{s.duration} {t('min', 'मिनट')}</span></p>
          <Button kind="line" to={`/booking/${s.id}`}>{t('Book', 'बुक करें')}</Button>
        </li>))}</ul>
      <Link to="/services" className="link mt-6 inline-block">{t('See every consultation', 'सभी परामर्श देखें')}</Link>
    </div></section>
  )
}

function Latest() {
  const { t, lang } = useApp()
  const q = useQuery({ queryKey: ['public', 'articles', 'home'], queryFn: () => get('/public/articles', { size: 3 }) })
  const list = q.data?.page.items
  if (!list?.length) return null
  return (
    <section className="py-20"><div className="wrap">
      <h2>{t('From the reading room', 'पठन कक्ष से')}</h2>
      <div className="mt-8 grid gap-10 md:grid-cols-3">{list.map((a) => <article key={a.id}>{a.coverUrl && <img src={`${a.coverUrl}?size=small`} alt="" loading="lazy" className="mb-4 aspect-[3/2] w-full rounded-lg object-cover" />}<h3 className="text-2xl"><Link className="hover:text-gold" to={`/articles/${a.slug}`}>{a.title}</Link></h3><p className="mt-2 text-haze">{a.excerpt}</p><p className="mt-2 text-haze">{day(a.publishedAt, lang)}</p></article>)}</div>
    </div></section>
  )
}

function Stars() {
  const { t, lang } = useApp()
  return (
    <section className="border-y border-line bg-ink py-20"><div className="wrap">
      <h2>{t('Twenty-seven stars on the Moon’s road', 'चंद्र पथ के सत्ताईस नक्षत्र')}</h2>
      <p className="mt-3 max-w-2xl text-haze">{t('The Moon rests in one nakshatra each day. The one it held when you were born sets your dasha sequence.', 'चंद्रमा प्रतिदिन एक नक्षत्र में रहता है। जन्म का नक्षत्र ही आपकी दशा का क्रम तय करता है।')}</p>
      <ul className="mt-8 columns-2 gap-8 sm:columns-3 lg:columns-4">{NAKSHATRAS.map((n, i) => <li key={n.en} className="break-inside-avoid border-b border-line py-2"><Link to={`/nakshatras#${i + 1}`} className="hover:text-gold">{name(n, lang)}</Link></li>)}</ul>
    </div></section>
  )
}

function Numbers() {
  const { homepage } = useApp()
  if (!homepage.stats?.length) return null
  return <section className="border-y border-line"><dl className="wrap flex flex-wrap justify-between gap-8 py-12">{homepage.stats.map((s) => <div key={s.label}><dt className="text-haze">{s.label}</dt><dd className="font-display text-3xl text-gold">{s.value}</dd></div>)}</dl></section>
}

function Voices() {
  const { homepage, t } = useApp()
  if (!homepage.testimonials?.length) return null
  return <section className="py-20"><div className="wrap"><h2>{t('What clients say', 'ग्राहकों के अनुभव')}</h2><div className="mt-8 grid gap-10 md:grid-cols-2">{homepage.testimonials.map((v) => <blockquote key={v.name + v.text} className="border-l-2 border-gold pl-6"><p className="font-display text-xl">{v.text}</p><footer className="mt-3 text-haze">{v.name}</footer></blockquote>)}</div></div></section>
}

export function FaqList({ items }) {
  return <div className="max-w-3xl">{items.map((f) => <details key={f.q} className="group border-b border-line py-4"><summary className="cursor-pointer font-display text-xl marker:text-gold">{f.q}</summary><p className="mt-3 text-haze">{f.a}</p></details>)}</div>
}
function Questions() {
  const { homepage, t } = useApp()
  if (!homepage.faq?.length) return null
  return <section className="py-20"><div className="wrap"><h2 className="mb-6">{t('Questions people ask', 'आम प्रश्न')}</h2><FaqList items={homepage.faq} /></div></section>
}

const SECTIONS = { explorer: Explorer, services: Featured, stats: Numbers, nakshatras: Stars, articles: Latest, testimonials: Voices, faq: Questions }

export default function Home() {
  const { homepage, site } = useApp()
  useSeo({ jsonLd: { '@context': 'https://schema.org', '@type': 'Organization', name: site.brand, url: typeof location === 'undefined' ? '' : location.origin, ...(site.email && { email: site.email }) } })
  return <><Hero />{homepage.sections.filter((s) => s.enabled && SECTIONS[s.id]).map((s) => { const S = SECTIONS[s.id]; return <S key={s.id} /> })}</>
}
