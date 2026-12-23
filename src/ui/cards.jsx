import { Link } from 'react-router-dom'
import { useApp } from '../lib/app'
import { day, rupees } from '../lib/format'
import HouseMark from './HouseMark'
import { Button, cx } from './kit'
import { Tilt } from './motion'

export function ServiceCard({ s, as: H = 'h3' }) {
  const { t } = useApp()
  return (
    <Tilt as="article" max={6} aura="#d6b36a" className="h-full rounded-[1.6rem]">
      <div className="glass relative flex h-full min-h-[31rem] flex-col overflow-hidden !rounded-[1.6rem]">
        <div className="relative grid h-52 place-items-center overflow-hidden border-b border-line bg-[radial-gradient(80%_90%_at_50%_110%,color-mix(in_srgb,var(--color-violet)_55%,transparent),transparent)]">
          {/^(\/api\/|https:)/.test(s.imageUrl || '') ? <img src={s.imageUrl} alt="" loading="lazy" draggable="false" className="absolute inset-0 size-full object-cover" /> : <HouseMark service={s} className="near w-32 text-gold drop-shadow-[0_16px_24px_rgb(0_0_0/.5)]" />}
        </div>
        <div className="flex flex-1 flex-col p-7">
          <H className="!text-[1.75rem]"><Link to={`/services/${s.slug}`} draggable="false" className="hover:text-gold">{s.title}</Link></H>
          <p className="mt-3 flex-1 text-haze">{s.description}</p>
          <div className="mt-6 flex items-end justify-between gap-4"><p>{s.discountPercent > 0 && <s className="block text-haze">{rupees(s.listPrice)}</s>}<span className="font-display text-3xl">{rupees(s.price)}</span><span className="block text-haze">{s.deliveryType === 'REPORT' ? t('Written report', 'लिखित रिपोर्ट') : `${s.duration} ${t('minutes', 'मिनट')}`}</span></p><Button to={`/booking/${s.id}`} draggable="false" aria-label={`${t('Book now', 'अभी बुक करें')}: ${s.title}`}>{t('Book now', 'अभी बुक करें')}</Button></div>
        </div>
      </div>
    </Tilt>
  )
}
export function ArticleCard({ a, big, as: H = 'h3' }) {
  const { t, lang } = useApp()
  return (
    <article className="group flex h-full flex-col">
      <Link to={`/articles/${a.slug}`} draggable="false" tabIndex={-1} aria-hidden className={cx('relative block overflow-hidden rounded-[1.4rem] border border-line bg-dusk', big ? 'aspect-[16/9]' : 'aspect-[4/3]')}>
        {a.coverUrl ? <img src={big ? a.coverUrl : `${a.coverUrl}?size=small`} alt="" loading="lazy" draggable="false" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <Plate seed={a.id} />}
      </Link>
      <p className="mt-5 text-haze">{[a.category, `${a.readMinutes} ${t('min read', 'मिनट')}`].filter(Boolean).join(', ')}</p>
      <H className={cx('mt-1', big ? '!text-[clamp(1.9rem,3.4vw,3rem)]' : '!text-2xl')}><Link className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-[0_100%] bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]" to={`/articles/${a.slug}`} draggable="false">{a.title}</Link></H>
      <p className="mt-2 line-clamp-3 text-haze">{a.excerpt}</p><p className="mt-auto pt-3 text-[.95rem] text-haze">{day(a.publishedAt, lang)}</p>
    </article>
  )
}
/** A star chart drawn from the article's number, so that no two articles without a picture look alike. */
function scatter(seed) {
  let s = (Number(seed) * 7919 + 13) % 2147483647
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  return { pts: Array.from({ length: 7 }, (_, i) => [30 + i * 57 + r() * 26, 60 + r() * 180, 2.5 + r() * 4.5]), hue: 235 + r() * 70, x: 90 + r() * 220 }
}
function Plate({ seed }) {
  const { pts, hue, x } = scatter(seed)
  return <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="size-full transition-transform duration-700 group-hover:scale-105" aria-hidden><rect width="400" height="300" fill={`hsl(${hue} 45% 13%)`} /><circle cx={x} cy="330" r="190" fill={`hsl(${hue + 20} 60% 34%)`} opacity=".5" /><circle cx={x} cy="345" r="190" fill={`hsl(${hue} 50% 9%)`} />{[70, 110, 150].map((q) => <circle key={q} cx={x} cy="150" r={q} fill="none" stroke="#d6b36a" opacity=".22" />)}<polyline points={pts.map((p) => p.slice(0, 2).join()).join(' ')} fill="none" stroke="#d6b36a" opacity=".65" />{pts.map(([a, b, c]) => <circle key={a} cx={a} cy={b} r={c} fill="#fff3d6" />)}</svg>
}
