import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { get } from '../lib/api'
import { useApp, useSeo } from '../lib/app'
import { day } from '../lib/format'
import { NAKSHATRAS, PLANETS, SIGNS, name } from '../lib/jyotish'
import { Button, Empty, Load, Loading, PageHead, cx } from '../ui/kit'
import { Html, Missing } from './Info'

export function Articles() {
  const { t, lang } = useApp()
  const [p, setP] = useSearchParams()
  const [text, setText] = useState(p.get('q') || '')
  const page = Number(p.get('page')) || 0, category = p.get('category') || '', tag = p.get('tag') || ''
  const q = useQuery({ queryKey: ['public', 'articles', p.toString()], queryFn: () => get('/public/articles', { q: p.get('q') || undefined, category: category || undefined, tag: tag || undefined, page, size: 9 }) })
  const go = (o) => { const n = new URLSearchParams(p); n.delete('page'); Object.entries(o).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); setP(n) }
  useSeo({ title: t('Astrology articles', 'ज्योतिष लेख'), canonical: page || p.get('q') || tag ? undefined : `${location.origin}/articles` })
  return (
    <>
      <PageHead title={t('Learn Jyotish, one idea at a time', 'ज्योतिष सीखें, एक-एक विचार')}>
        <form className="mt-2 flex gap-2" role="search" onSubmit={(e) => { e.preventDefault(); go({ q: text.trim() }) }}><input className="field" aria-label={t('Search articles', 'लेख खोजें')} placeholder={t('Search articles', 'लेख खोजें')} value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit">{t('Search', 'खोजें')}</Button></form>
      </PageHead>
      <div className="wrap py-12"><Load q={q}>{(r) => <>
        {(r.categories.length > 1 || tag) && <div className="mb-8 flex flex-wrap gap-4"><button type="button" className={cx(!category && !tag ? 'text-gold underline' : 'text-haze')} onClick={() => go({ category: '', tag: '' })}>{t('All', 'सभी')}</button>{r.categories.map((c) => <button key={c.name} type="button" className={cx(category === c.name ? 'text-gold underline' : 'text-haze hover:text-moon')} onClick={() => go({ category: c.name })}>{c.name} ({c.total})</button>)}{tag && <span className="text-gold">#{tag}</span>}</div>}
        {!r.page.items.length ? <Empty title={t('No articles match', 'कोई लेख नहीं मिला')}>{t('Try fewer words.', 'कम शब्दों से खोजें।')}</Empty> : <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{r.page.items.map((a) => <article key={a.id}>{a.coverUrl && <img src={`${a.coverUrl}?size=small`} alt="" loading="lazy" className="mb-4 aspect-[3/2] w-full rounded-lg object-cover" />}<h2 className="text-2xl"><Link to={`/articles/${a.slug}`} className="hover:text-gold">{a.title}</Link></h2><p className="mt-2 text-haze">{a.excerpt}</p><p className="mt-3 text-haze">{day(a.publishedAt, lang)}, {a.readMinutes} {t('min read', 'मिनट')}</p></article>)}</div>}
        {r.page.total > r.page.size && <nav className="mt-12 flex justify-between" aria-label={t('Pages', 'पृष्ठ')}><Button kind="line" disabled={!page} onClick={() => go({ page: page - 1 || '' })}>{t('Newer', 'नए')}</Button><Button kind="line" disabled={(page + 1) * r.page.size >= r.page.total} onClick={() => go({ page: page + 1 })}>{t('Older', 'पुराने')}</Button></nav>}
      </>}</Load></div>
    </>
  )
}

export function Article() {
  const { slug } = useParams()
  const { t, lang, site } = useApp()
  const q = useQuery({ queryKey: ['public', 'article', slug], queryFn: () => get(`/public/articles/${slug}`) })
  const a = q.data
  useSeo({ title: a?.seoTitle || a?.title, description: a?.seoDescription || a?.excerpt, image: a?.ogImage || a?.coverUrl, canonical: a?.canonicalUrl, noindex: a?.noindex,
    jsonLd: a && { '@context': 'https://schema.org', '@graph': [{ '@type': 'Article', headline: a.title, datePublished: a.publishedAt, dateModified: a.updatedAt, author: { '@type': a.author ? 'Person' : 'Organization', name: a.author || site.brand }, ...(a.coverUrl && { image: new URL(a.coverUrl, location.origin).href }) }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Articles', item: `${location.origin}/articles` }, { '@type': 'ListItem', position: 2, name: a.title }] }] } })
  if (q.isPending) return <Loading />
  if (!a) return <Missing />
  return (
    <article className="wrap py-14">
      <Link to="/articles" className="link">{t('All articles', 'सभी लेख')}</Link>
      <h1 className="mt-5 max-w-4xl">{a.title}</h1>
      <p className="mt-4 text-haze">{[a.author, day(a.publishedAt, lang), `${a.readMinutes} ${t('min read', 'मिनट')}`].filter(Boolean).join(', ')}</p>
      {a.coverUrl && <img src={a.coverUrl} alt="" className="mt-8 max-h-[30rem] w-full rounded-lg object-cover" />}
      <div className="mt-10"><Html html={a.body} /></div>
      {a.tags && <p className="mt-8 flex flex-wrap gap-3">{a.tags.split(',').map((x) => x.trim()).filter(Boolean).map((x) => <Link key={x} className="link" to={`/articles?tag=${encodeURIComponent(x)}`}>#{x}</Link>)}</p>}
      {a.related.length > 0 && <aside className="mt-16 border-t border-line pt-8"><h2 className="text-2xl">{t('Read next', 'आगे पढ़ें')}</h2><ul className="mt-4 space-y-2">{a.related.map((r) => <li key={r.id}><Link className="link text-lg" to={`/articles/${r.slug}`}>{r.title}</Link></li>)}</ul></aside>}
    </article>
  )
}

export function Nakshatras() {
  const { t, lang } = useApp()
  useSeo({ title: t('The 27 nakshatras', '27 नक्षत्र') })
  return (
    <>
      <PageHead title={t('The 27 nakshatras', '27 नक्षत्र')}>{t('Each spans 13°20′ of the zodiac and is split into four padas of 3°20′.', 'प्रत्येक 13°20′ का है और 3°20′ के चार चरणों में बँटा है।')}</PageHead>
      <div className="wrap py-12"><Button to="/kundli" className="mb-8">{t('Find my nakshatra', 'मेरा नक्षत्र जानें')}</Button><ol className="grid gap-x-10 md:grid-cols-2">{NAKSHATRAS.map((n, i) => {
        const start = (i * 40) / 3, sign = SIGNS[Math.floor(start / 30)], d = start % 30
        return <li key={n.en} id={i + 1} className="flex scroll-mt-28 gap-5 border-b border-line py-5 target:bg-dusk"><span className="w-10 font-display text-2xl text-gold">{i + 1}</span><div><h2 className="text-xl">{name(n, lang)}</h2><p>{n.note}</p><p className="text-haze">{t('Begins at', 'आरंभ')} {name(sign, lang)} {Math.floor(d + 1e-9)}°{String(Math.round((d - Math.floor(d + 1e-9)) * 60)).padStart(2, '0')}′, {t('ruled by', 'स्वामी')} {name(PLANETS[n.lord], lang)}</p></div></li>
      })}</ol></div>
    </>
  )
}

export function Planets() {
  const { t, lang } = useApp()
  const q = useQuery({ queryKey: ['public', 'transits', 0], queryFn: () => get('/kundli/transits'), staleTime: 36e5 })
  useSeo({ title: t('Navagraha: the nine grahas', 'नवग्रह') })
  return (
    <>
      <PageHead title={t('Navagraha, and where they are today', 'नवग्रह और उनकी आज की स्थिति')} />
      <div className="wrap py-12"><Load q={q}>{(l) => l.map((p) => { const g = PLANETS[p.name]; return (
        <article key={p.name} className="grid gap-2 border-b border-line py-6 md:grid-cols-[14rem_1fr_16rem] md:items-center"><h2 className="flex items-center gap-4 text-2xl"><span className="size-6 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, white, ${g.color} 45%, #0a0e24)` }} />{name(g, lang)}</h2><p>{t(g.note, g.noteHi)}</p><p className="text-haze">{name(SIGNS[p.sign], lang)} {Math.floor(p.degree)}°, {name(NAKSHATRAS[p.nakshatra], lang)}{p.retrograde && !['Rahu', 'Ketu'].includes(p.name) ? t(', retrograde', ', वक्री') : ''}</p></article>) })}</Load></div>
    </>
  )
}
