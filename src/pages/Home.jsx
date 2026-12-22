import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { get } from '../lib/api'
import { useApp, useSeo } from '../lib/app'
import { day, rupees } from '../lib/format'
import { HOUSES, NAKSHATRAS, PLANETS, SIGNS, name } from '../lib/jyotish'
import { useServices } from '../lib/data'
import KundliChart from '../kundli/KundliChart'
import Sky from '../sky/Sky'
import HouseMark from '../ui/HouseMark'
import { Button, Tabs } from '../ui/kit'

const HI = { 'Decode Your Destiny.': 'अपने भाग्य को समझें।', 'Understand Your Universe.': 'अपने ब्रह्मांड को जानें।', 'Ancient Vedic Wisdom Meets Artificial Intelligence.': 'प्राचीन वैदिक ज्ञान और कृत्रिम बुद्धिमत्ता का संगम।', 'Generate Your Kundli': 'कुंडली बनाएँ', 'Explore AI Astrology': 'AI ज्योतिष देखें', 'Book Expert Consultation': 'विशेषज्ञ से परामर्श' }

function Hero() {
  const { homepage: { hero }, lang, t } = useApp()
  const h = (s) => t(s, HI[s])
  const [picked, setPicked] = useState('')
  const [now] = useState(() => new Date())
  const date = useMemo(() => (picked ? new Date(`${picked}T12:00:00`) : now), [picked, now])
  return (
    <section className="relative isolate min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-[radial-gradient(120%_90%_at_78%_45%,#241a5c_0%,#120f38_38%,#0a0e24_72%)]">
      {hero.backgroundUrl && <img src={hero.backgroundUrl} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-50" />}
      {hero.show3d && <div className="absolute inset-0 -z-10 max-lg:bottom-auto max-lg:h-[50dvh] max-lg:[mask-image:linear-gradient(black_62%,transparent)]"><Sky mode="orbits" hero date={date} lang={lang} /></div>}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/40 to-transparent lg:bg-gradient-to-r lg:from-night/90 lg:via-night/10" />
      <div className="wrap flex min-h-[calc(100dvh-4.5rem)] flex-col justify-center py-10 max-lg:justify-end max-lg:pt-[42dvh]">
        <div className="max-w-[43rem]">
          <h1 className="bg-gradient-to-b from-[#fff6df] via-[#ecd6a4] to-[#c39a52] bg-clip-text pb-2 text-transparent [filter:drop-shadow(0_0_26px_rgb(220_193_137/.35))] !text-[clamp(2.1rem,3.7vw,3.2rem)]">{h(hero.title)}<br />{h(hero.titleAccent)}</h1>
          <p className="mt-4 text-xl">{h(hero.subtitle)}</p>
          <div className="mt-7 flex flex-wrap gap-3">{hero.ctas?.map((c, i) => <Button key={c.to + c.label} to={c.to} kind={i ? 'line' : 'gold'}>{h(c.label)}</Button>)}</div>
          {hero.show3d && (
            <div className="mt-10 max-w-lg border-t border-gold/30 pt-5">
              <label htmlFor="sky-date" className="font-display text-xl">{t('Turn the sky to the day you were born', 'आकाश को अपने जन्म के दिन पर ले जाएँ')}</label>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input id="sky-date" type="date" className="field w-auto" min="1900-01-01" max="2100-12-31" value={picked} onChange={(e) => { const v = e.target.value; if (!v || (v >= '1900-01-01' && v <= '2100-12-31')) setPicked(v) }} />
                {picked ? <><Button to={`/kundli?date=${picked}`}>{t('See this Kundli', 'यह कुंडली देखें')}</Button><Button kind="line" onClick={() => setPicked('')}>{t('Today', 'आज')}</Button></> : null}
              </div>
              <p className="mt-3 text-haze" aria-live="polite">{t(`Planets shown at their real places in orbit on ${day(date)}. Distances are compressed.`, `ग्रह ${day(date, 'hi')} की वास्तविक कक्षीय स्थिति में। दूरियाँ संक्षिप्त हैं।`)}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/** The Moon as lit tonight; `apart` is its angle ahead of the Sun. */
function MoonFace({ apart, label }) {
  const k = Math.cos((apart * Math.PI) / 180), waxing = apart < 180
  const lit = `M50 6 A44 44 0 0 ${waxing ? 1 : 0} 50 94 A${Math.abs(k) * 44} 44 0 0 ${(k > 0) === waxing ? 0 : 1} 50 6Z`
  return (
    <svg viewBox="0 0 100 100" className="w-full max-w-56 drop-shadow-[0_0_38px_rgb(228_230_243/.28)]" role="img" aria-label={label}>
      <defs><radialGradient id="moon" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#fffdf4" /><stop offset=".7" stopColor="#d9d6e4" /><stop offset="1" stopColor="#9e9ab8" /></radialGradient><clipPath id="lit"><path d={lit} /></clipPath></defs>
      <circle cx="50" cy="50" r="44" fill="#1a1b42" stroke="#3b3c72" strokeWidth=".6" />
      <g clipPath="url(#lit)"><circle cx="50" cy="50" r="44" fill="url(#moon)" />{[[38, 34, 9], [58, 30, 6], [62, 52, 10], [36, 62, 7], [52, 74, 5], [28, 48, 4], [70, 70, 4]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#8d89a8" opacity=".28" />)}</g>
    </svg>
  )
}

function Today() {
  const { t, lang } = useApp()
  const [sky, setSky] = useState(null)
  useEffect(() => {
    let on = true
    const load = () => import('../sky/positions').then((m) => {
      if (!on) return
      const now = new Date(), asc = m.lagna(now, 28.6139, 77.209)
      setSky({ now, p: m.panchang(now), lagna: Math.floor(asc / 30), planets: m.grahas(now).map((g) => ({ name: g.name, sign: Math.floor(g.longitude / 30), degree: g.longitude % 30 })) })
    })
    load()
    const timer = setInterval(load, 60_000)
    return () => { on = false; clearInterval(timer) }
  }, [])
  const p = sky?.p
  const pair = (x) => t(x[0], x[1])
  return (
    <section className="relative overflow-hidden border-t border-line py-20 md:py-28">
      <div className="wrap grid min-h-[30rem] items-center gap-12 lg:grid-cols-[13rem_1fr_minmax(0,25rem)]">
        {sky && <>
          <MoonFace apart={p.apart} label={t(`The Moon now, ${pair(p.tithi)}`, `आज का चंद्र, ${pair(p.tithi)}`)} />
          <div>
            <h2>{t('Today’s panchang', 'आज का पंचांग')}</h2>
            <p className="mt-2 text-haze">{sky.now.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })} IST</p>
            <dl className="mt-7">{[[t('Tithi', 'तिथि'), `${p.waxing ? t('Shukla', 'शुक्ल') : t('Krishna', 'कृष्ण')} ${pair(p.tithi)}`], [t('Nakshatra', 'नक्षत्र'), `${name(NAKSHATRAS[p.nakshatra], lang)}, ${t('pada', 'चरण')} ${p.pada}`], [t('Yoga', 'योग'), pair(p.yoga)], [t('Moon in', 'चंद्र राशि'), name(SIGNS[p.moonSign], lang)], [t('Sun in', 'सूर्य राशि'), name(SIGNS[p.sunSign], lang)]].map(([a, b]) => <div key={a} className="flex items-baseline justify-between gap-6 border-b border-line py-3"><dt className="text-haze">{a}</dt><dd className="font-display text-xl">{b}</dd></div>)}</dl>
          </div>
          <figure><KundliChart style="north" lagna={sky.lagna} planets={sky.planets} lang={lang} title={t('Chart of this moment for New Delhi', 'नई दिल्ली की इस क्षण की कुंडली')} /><figcaption className="mt-3 text-haze">{t('The Kundli of anyone born in New Delhi this minute.', 'इस मिनट नई दिल्ली में जन्मे व्यक्ति की कुंडली।')} <Link className="link" to="/kundli">{t('Make yours', 'अपनी बनाएँ')}</Link></figcaption></figure>
        </>}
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
  const q = useServices()
  const list = (q.data || []).filter((s) => s.featured).slice(0, 3)
  if (!list.length) return null
  return (
    <section className="bg-gradient-to-b from-night to-dusk/70 py-20 md:py-28"><div className="wrap">
      <div className="flex flex-wrap items-end justify-between gap-6"><h2 className="max-w-xl">{t('Some questions deserve a person', 'कुछ प्रश्न ज्योतिषी से ही पूछें')}</h2><Link to="/services" className="link">{t('See every consultation', 'सभी परामर्श देखें')}</Link></div>
      <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">{list.map((s) => (
        <article key={s.id} className="group flex flex-col bg-night p-7 transition-colors hover:bg-ink">
          <HouseMark service={s} className="mb-8 w-28 text-gold" />
          <h3 className="text-2xl">{s.title}</h3><p className="mt-2 flex-1 text-haze">{s.description}</p>
          <div className="mt-7 flex items-center justify-between gap-4 border-t border-line pt-5"><p><b className="text-2xl">{rupees(s.price)}</b><br /><span className="text-haze">{s.duration} {t('minutes', 'मिनट')}</span></p><Button to={`/booking/${s.id}`}>{t('Book', 'बुक करें')}</Button></div>
        </article>))}</div>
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

const SECTIONS = { today: Today, explorer: Explorer, services: Featured, stats: Numbers, nakshatras: Stars, articles: Latest, testimonials: Voices, faq: Questions }

export default function Home() {
  const { homepage, site } = useApp()
  useSeo({ jsonLd: { '@context': 'https://schema.org', '@type': 'Organization', name: site.brand, url: typeof location === 'undefined' ? '' : location.origin, ...(site.email && { email: site.email }) } })
  return <><Hero />{homepage.sections.filter((s) => s.enabled && SECTIONS[s.id]).map((s) => { const S = SECTIONS[s.id]; return <S key={s.id} /> })}</>
}
