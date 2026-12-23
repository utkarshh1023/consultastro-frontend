import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useApp } from '../../lib/app'
import { cx } from '../../ui/kit'
import { Lift, Rise, Tilt, calm, desktop, onView } from '../../ui/motion'
import Slider from '../../ui/Slider'

const ring = (n, r, f) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return f(100 + Math.cos(a) * r, 100 + Math.sin(a) * r, i, a) })
const Box = ({ s = 70, o = 1, i = 0 }) => <path className="draw" pathLength="1" style={{ '--i': i }} opacity={o} d={`M${100 - s} ${100 - s}H${100 + s}V${100 + s}H${100 - s}Z M${100 - s} ${100 - s}L${100 + s} ${100 + s}M${100 + s} ${100 - s}L${100 - s} ${100 + s}M100 ${100 - s}L${100 + s} 100 100 ${100 + s} ${100 - s} 100Z`} />
/** One drawing per subject. Each is the thing itself, not an icon for it. */
const ART = {
  kundli: <><Box />{[[100, 62], [62, 100], [138, 100], [100, 138], [58, 46], [142, 154]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.500" fill="currentColor" stroke="none" />)}</>,
  birth: <><path className="draw" pathLength="1" d="M20 128H180" /><path className="draw" pathLength="1" d="M58 128a42 42 0 0 1 84 0" style={{ '--i': 2 }} />{ring(24, 62, (x, y, i, a) => y < 122 && <line key={i} x1={x} y1={y + 28} x2={x + Math.cos(a) * (i % 2 ? 10 : 20)} y2={y + 28 + Math.sin(a) * (i % 2 ? 10 : 20)} />)}<path d="M36 142H164M56 156H144M78 170H122" opacity=".5" /></>,
  nakshatra: <><path className="draw" pathLength="1" d="M34 138 62 92 98 104 128 58 168 44M98 104 122 142 160 150" />{[[34, 138, 5], [62, 92, 4], [98, 104, 7], [128, 58, 4], [168, 44, 6], [122, 142, 4], [160, 150, 3]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="currentColor" stroke="none" />)}{[[50, 44], [148, 100], [80, 166], [186, 96]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.600" fill="currentColor" stroke="none" />)}</>,
  dasha: <>{[82, 66, 50, 34].map((r, i) => <circle key={r} className="draw" pathLength="1" style={{ '--i': i }} cx="100" cy="100" r={r} opacity={1 - i * 0.18} strokeWidth={i === 1 ? 7 : 1.6} strokeDasharray="1" />)}{ring(9, 82, (x, y, i) => <circle key={i} cx={x} cy={y} r="4" fill="currentColor" stroke="none" />)}</>,
  planets: <>{[[84, 30], [62, 22], [40, 14]].map(([a, b], i) => <ellipse key={a} className="draw" pathLength="1" style={{ '--i': i * 2 }} cx="100" cy="100" rx={a} ry={b} transform="rotate(-18 100 100)" />)}<circle cx="100" cy="100" r="9" fill="currentColor" stroke="none" /><circle cx="176" cy="82" r="7" fill="currentColor" stroke="none" /><circle cx="46" cy="104" r="5" fill="currentColor" stroke="none" /><circle cx="122" cy="78" r="3.500" fill="currentColor" stroke="none" /></>,
  varga: <>{[76, 58, 40, 22].map((s, i) => <Box key={s} s={s} o={1 - i * 0.12} i={i * 2} />)}</>,
  career: <><path className="draw" pathLength="1" d="M20 172 78 96 104 126 140 62 184 172Z" /><path d="M140 62V28M140 28 162 37 140 46" /><path d="M20 172H184" opacity=".5" />{[[46, 48], [70, 32], [96, 58]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.200" fill="currentColor" stroke="none" />)}</>,
  marriage: <><circle className="draw" pathLength="1" cx="76" cy="104" r="48" /><circle className="draw" pathLength="1" style={{ '--i': 3 }} cx="124" cy="104" r="48" /><path d="M100 62a48 48 0 0 1 0 84 48 48 0 0 1 0-84Z" fill="currentColor" fillOpacity=".28" stroke="none" />{ring(36, 78, (x, y, i) => <circle key={i} cx={x} cy={y + 4} r="1.300" fill="currentColor" stroke="none" />)}</>,
}
const CARDS = [
  ['kundli', '/ai-astrology', '#d6b36a', 'Kundli Analysis', 'Ask the AI about your own chart and get an answer built on its placements.', 'कुंडली विश्लेषण', 'अपनी कुंडली पर AI से प्रश्न पूछें, उत्तर आपकी ग्रह स्थिति से।'],
  ['birth', '/kundli', '#ff9d45', 'Birth Chart', 'The sky at your first breath, in North, South or East Indian style.', 'जन्म कुंडली', 'आपके जन्म का आकाश, उत्तर, दक्षिण या पूर्व शैली में।'],
  ['nakshatra', '/nakshatras', '#a78bfa', 'Nakshatra Analysis', 'Twenty-seven stars on the Moon’s road. One of them is yours.', 'नक्षत्र विश्लेषण', 'चंद्र पथ के सत्ताईस नक्षत्र। उनमें से एक आपका है।'],
  ['dasha', '/dasha', '#7fb2ff', 'Dasha Analysis', 'Which graha runs your present years, and when the next one takes over.', 'दशा विश्लेषण', 'अभी किस ग्रह की दशा है और अगली कब शुरू होगी।'],
  ['planets', '/planets', '#8fd9b2', 'Planetary Positions', 'Where all nine grahas stand today, sign, degree and star.', 'ग्रह स्थिति', 'आज नौ ग्रह कहाँ हैं: राशि, अंश और नक्षत्र।'],
  ['varga', '/kundli', '#f3a6c8', 'Varga Charts', 'The chart divided finer: navamsa for marriage, dashamsa for work.', 'वर्ग कुंडली', 'सूक्ष्म कुंडली: विवाह के लिए नवमांश, कर्म के लिए दशमांश।'],
  ['career', '/career-astrology', '#ffcf7a', 'Career Astrology', 'The tenth house, its lord, and the kind of work that suits you.', 'करियर ज्योतिष', 'दशम भाव, दशमेश और आपके अनुकूल कार्य।'],
  ['marriage', '/compatibility', '#ff8f9f', 'Marriage Compatibility', 'Two Moons compared across eight kootas and thirty-six points.', 'विवाह मिलान', 'दो चंद्र, आठ कूट, छत्तीस गुण।'],
]

function Card({ c: [art, to, aura, en, text, hi, textHi] }) {
  const { t } = useApp()
  const ref = useRef()
  useEffect(() => onView(ref.current, () => ref.current?.classList.add('on')), [])
  return (
    <Tilt aura={aura} className="h-full rounded-[1.6rem]">
      <Link ref={ref} to={to} draggable="false" className="glass group relative flex h-full min-h-[27rem] flex-col overflow-hidden !rounded-[1.6rem] p-7 [transform-style:preserve-3d]" style={{ '--aura': aura }}>
        <span className="absolute -top-24 -right-20 size-72 rounded-full opacity-70 blur-3xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: `radial-gradient(circle, ${aura}66, transparent 70%)` }} aria-hidden />
        <svg viewBox="0 0 200 200" className="near mx-auto w-48 drop-shadow-[0_18px_22px_rgb(0_0_0/.45)]" style={{ color: `color-mix(in srgb, ${aura} var(--art, 100%), #14183a)` }} fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinejoin="round" strokeLinecap="round" aria-hidden>{ART[art]}</svg>
        <span className="mid mt-auto pt-6"><h3 className="flex items-start justify-between gap-3 !text-[1.75rem]">{t(en, hi)}<ArrowUpRight className="mt-1 size-6 shrink-0 text-haze transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-moon" aria-hidden /></h3><p className="mt-2 text-haze">{t(text, textHi)}</p></span>
      </Link>
    </Tilt>
  )
}

/** On a desktop the row travels sideways as the page scrolls. On touch screens it is an ordinary carousel. */
export default function Explore({ title, text }) {
  const { t } = useApp()
  const [wide] = useState(() => desktop() && !calm() && window.innerHeight > 620)
  const root = useRef(), row = useRef()
  useEffect(() => {
    if (!wide) return
    let trigger, off
    import('../../lib/scroll').then(({ gsap, ScrollTrigger }) => {
      if (off) return
      const way = () => row.current.scrollWidth - row.current.parentElement.clientWidth
      const size = () => { root.current.style.height = `${window.innerHeight + way()}px` }
      size()
      ScrollTrigger.addEventListener('refreshInit', size)
      const tween = gsap.fromTo(row.current, { x: 0 }, { x: () => -way(), ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } })
      trigger = () => { ScrollTrigger.removeEventListener('refreshInit', size); tween.scrollTrigger.kill(); tween.kill() }
    })
    return () => { off = true; trigger?.() }
  }, [wide])
  const head = <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3"><Rise text={title} />{text && <p className="max-w-sm text-lg text-haze">{text}</p>}</div>
  if (!wide) return <section className="overflow-hidden py-20 md:py-28">{head}<div className="wrap mt-10"><Slider label={title} items={CARDS} keyOf={(c) => c[0]} render={(c) => <Card c={c} />} width="min(20rem, 82vw)" /></div></section>
  return (
    <section ref={root} className="relative" onFocus={(e) => { // keyboard users: bring a focused card into view by moving the page
      const card = e.target.closest('[data-card]'); if (!card || !e.target.matches(':focus-visible')) return
      const i = Number(card.dataset.card), span = root.current.offsetHeight - window.innerHeight
      window.scrollTo({ top: root.current.offsetTop + (span * i) / (CARDS.length - 1) })
    }}>
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-clip pt-18">
        {head}
        <div className="mt-[5svh]"><div ref={row} className={cx('flex w-max gap-6 px-[max(1.25rem,calc((100vw-80rem)/2))] pb-6')} aria-label={t('Subjects', 'विषय')}>{CARDS.map((c, i) => <Lift key={c[0]} i={i} data-card={i} className="w-[21.500rem] shrink-0"><Card c={c} /></Lift>)}</div></div>
      </div>
    </section>
  )
}
