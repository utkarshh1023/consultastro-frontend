import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { del, get, post, put } from '../../lib/api'
import { isFuture, slugify, when } from '../../lib/format'
import { Area, Button, Check, Confirm, Dialog, Input, Load, Loading, Status } from '../../ui/kit'
import { Html } from '../Info'
import { ImageField, Listing, Table, Title, UploadButton, fromLocal, toLocal, uploadFile, useAct, useAdmin } from './parts'

const Editor = lazy(() => import('./Editor'))
const BLANK = { slug: '', title: '', excerpt: '', body: '', coverUrl: '', category: '', tags: '', author: '', featured: false, status: 'DRAFT', publishAt: null, seoTitle: '', seoDescription: '', canonicalUrl: '', ogImage: '', noindex: false }
const scheduled = (r) => r.status === 'PUBLISHED' && isFuture(r.publishAt)

function ItemForm({ type, initial, close }) {
  const key = `draft:${type}:${initial.id || 'new'}`
  const [f, setF] = useState(initial), [dirty, setDirty] = useState(false), [seed, setSeed] = useState(0), [preview, setPreview] = useState(false), [ask, setAsk] = useState(null)
  const [kept, setKept] = useState(() => { try { const d = JSON.parse(localStorage.getItem(key)); return d && d.version === initial.version ? d : null } catch { return null } })
  const change = (o) => { setF((x) => ({ ...x, ...o })); setDirty(true) }
  const set = (k) => (e) => change({ [k]: e.target.value })
  useEffect(() => { if (!dirty) return; const timer = setTimeout(() => { try { localStorage.setItem(key, JSON.stringify(f)) } catch { /* storage full */ } }, 1500); return () => clearTimeout(timer) }, [f, dirty, key])
  const forget = () => { try { localStorage.removeItem(key) } catch { /* nothing kept */ } }
  const save = useAct((o) => { const b = Object.fromEntries(Object.keys({ ...BLANK, version: 1 }).map((k) => [k, { ...f, ...o }[k] ?? null])); b.featured = !!b.featured; b.noindex = !!b.noindex; return f.id ? put(`/admin/content/${type}/${f.id}`, b) : post(`/admin/content/${type}`, b) }, 'Saved', () => { forget(); close() })
  const remove = useAct(() => del(`/admin/content/${type}/${f.id}`), 'Deleted', close), restore = useAct((v) => post(`/admin/content/${type}/${f.id}/restore/${v}`), 'Version restored', () => { forget(); close() })
  const article = type === 'articles', live = f.status === 'PUBLISHED'
  return (
    <div>
      <Title action={<div className="flex flex-wrap gap-2"><Button kind="line" onClick={() => (dirty ? setAsk({ title: 'Leave without saving?', text: 'Your changes stay on this device and will be offered next time.', action: 'Leave', run: close }) : close())}>Back</Button><Button kind="line" onClick={() => setPreview(true)}>Preview</Button>{live ? <Button kind="line" busy={save.isPending} onClick={() => save.mutate({ status: 'DRAFT' })}>Unpublish</Button> : <Button kind="line" busy={save.isPending} disabled={!f.title || !f.slug} onClick={() => save.mutate({ status: 'DRAFT' })}>Save draft</Button>}<Button busy={save.isPending} disabled={!f.title || !f.slug} onClick={() => save.mutate({ status: 'PUBLISHED' })}>{live ? 'Save changes' : isFuture(f.publishAt) ? 'Schedule' : 'Publish'}</Button></div>}>{f.id ? 'Edit' : 'New'} {article ? 'article' : 'page'}</Title>
      {kept && <div className="panel mb-5 flex flex-wrap items-center gap-3 border-gold/60 p-4">You have unsaved work on this device.<Button size="sm" onClick={() => { setF(kept); setDirty(true); setSeed(seed + 1); setKept(null) }}>Continue it</Button><Button size="sm" kind="line" onClick={() => { forget(); setKept(null) }}>Discard it</Button></div>}
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4"><Input label="Title" required maxLength={190} value={f.title} onChange={(e) => change({ title: e.target.value, ...(!f.id && { slug: slugify(e.target.value) }) })} /><Area label="Summary" rows={2} maxLength={500} value={f.excerpt || ''} onChange={set('excerpt')} /><Suspense fallback={<Loading />}><Editor key={seed} value={f.body} onChange={(body) => change({ body })} /></Suspense></div>
        <div className="space-y-4">
          <Input label="Address" hint={`${location.host}/${article ? 'articles' : 'p'}/${f.slug}`} value={f.slug} onChange={set('slug')} /><Input label="Publish at" type="datetime-local" hint="Leave empty to publish at once" value={toLocal(f.publishAt)} onChange={(e) => change({ publishAt: fromLocal(e.target.value) })} /><ImageField label="Cover image" value={f.coverUrl} onChange={(coverUrl) => change({ coverUrl })} />
          {article && <><Input label="Category" value={f.category || ''} onChange={set('category')} /><Input label="Tags, separated by commas" value={f.tags || ''} onChange={set('tags')} /><Input label="Author" value={f.author || ''} onChange={set('author')} /></>}
          <details className="panel p-4"><summary className="cursor-pointer font-semibold">Search and sharing</summary><div className="mt-4 space-y-4"><div className="rounded bg-white p-4 font-[Arial] leading-snug text-[#4d5156]"><p className="text-[.9rem]">{location.host}</p><p className="text-lg text-[#1a0dab]">{f.seoTitle || f.title || 'Title'}</p><p className="text-[.9rem]">{(f.seoDescription || f.excerpt || 'Description').slice(0, 160)}</p></div><Input label="Search title" maxLength={190} hint={`${(f.seoTitle || '').length} of about 60 characters`} value={f.seoTitle || ''} onChange={set('seoTitle')} /><Area label="Search description" rows={3} maxLength={320} hint={`${(f.seoDescription || '').length} of about 155 characters`} value={f.seoDescription || ''} onChange={set('seoDescription')} /><Input label="Canonical address" value={f.canonicalUrl || ''} onChange={set('canonicalUrl')} /><ImageField label="Sharing image" value={f.ogImage} onChange={(ogImage) => change({ ogImage })} /><Check label="Hide from search engines" checked={!!f.noindex} onChange={(e) => change({ noindex: e.target.checked })} /></div></details>
          {f.versions?.length > 0 && <details className="panel p-4"><summary className="cursor-pointer font-semibold">Earlier versions ({f.versions.length})</summary><ul className="mt-3">{f.versions.map((v) => <li key={v.version} className="flex items-center justify-between gap-2 border-b border-line py-2"><span>{v.version}. {when(v.createdAt)}</span><Button size="sm" kind="line" onClick={() => setAsk({ title: `Restore version ${v.version}?`, text: 'The current text is kept as a version too.', action: 'Restore', run: () => restore.mutate(v.version) })}>Restore</Button></li>)}</ul></details>}
          {f.id && <Button kind="danger" onClick={() => setAsk({ title: `Delete “${f.title}”?`, text: 'The page and its versions are removed for good.', action: 'Delete', run: () => remove.mutate() })}>Delete</Button>}
        </div>
      </div>
      <Dialog wide open={preview} onClose={() => setPreview(false)} title={f.title || 'Untitled'}><p className="mb-6 text-haze">{f.excerpt}</p><Html html={f.body} /></Dialog><Confirm ask={ask} onClose={() => setAsk(null)} />
    </div>
  )
}

export function Items({ type }) {
  const [open, setOpen] = useState(null), article = type === 'articles'
  const load = useAct((id) => get(`/admin/content/${type}/${id}`), null, setOpen)
  if (open) return <ItemForm type={type} initial={open} close={() => setOpen(null)} />
  return <><Title action={<Button onClick={() => setOpen(BLANK)}>{article ? 'New article' : 'New page'}</Button>}>{article ? 'Articles' : 'Pages'}</Title>{!article && <p className="mb-5 max-w-2xl text-haze">Pages with the address name about, privacy or terms fill those sections of the site. Any other page appears at /p/its-name.</p>}<Listing path={`content/${type}`} search="Title or address" onOpen={(r) => load.mutate(r.id)} filters={[['status', 'Status', ['DRAFT', 'PUBLISHED']]]} columns={[['Title', (r) => r.title], ['Address', (r) => r.slug], ...(article ? [['Category', (r) => r.category]] : []), ['Edited', (r) => when(r.updatedAt)], ['Status', (r) => (scheduled(r) ? <Status value="PENDING">Scheduled {when(r.publishAt)}</Status> : <Status value={r.status} />)]]} /></>
}

/** Loads a settings object, edits a copy, saves the whole thing. */
export function SettingForm({ name, title, children }) {
  const q = useAdmin(`settings/${name}`)
  const [f, setF] = useState(null)
  const save = useAct(() => put(`/admin/settings/${name}`, f), 'Saved. The website shows it now.', () => setF(null))
  return <><Title action={<Button disabled={!f} busy={save.isPending} onClick={() => save.mutate()}>Save changes</Button>}>{title}</Title><Load q={q}>{(d) => children(f || d, (o) => setF({ ...(f || d), ...o }))}</Load></>
}
function Rows({ label, items, fields, onChange }) {
  return <fieldset><legend className="mb-2 text-lg font-semibold">{label}</legend>{items.map((it, i) => <div key={i} className="mb-3 grid gap-2 border-b border-line pb-3 md:grid-cols-[1fr_1fr_auto]">{fields.map(([k, l]) => <input key={k} aria-label={l} placeholder={l} className="field" value={it[k] || ''} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))} />)}<Button size="sm" kind="line" onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</Button></div>)}<Button size="sm" kind="line" onClick={() => onChange([...items, Object.fromEntries(fields.map(([k]) => [k, '']))])}>Add</Button></fieldset>
}
const SECTION = { today: 'Today’s panchang', explorer: '3D sky explorer', services: 'Featured consultations', stats: 'Numbers', nakshatras: 'Nakshatras', articles: 'Latest articles', testimonials: 'Testimonials', faq: 'Questions' }

export function Homepage() {
  return <SettingForm name="homepage" title="Website home page">{(f, set) => {
    const hero = (o) => set({ hero: { ...f.hero, ...o } }), move = (i, d) => { const s = [...f.sections]; [s[i], s[i + d]] = [s[i + d], s[i]]; set({ sections: s }) }
    return <div className="grid max-w-5xl gap-10">
      <fieldset className="grid gap-4 md:grid-cols-2"><legend className="mb-2 text-lg font-semibold">Opening screen</legend><Input label="Headline, first line" value={f.hero.title} onChange={(e) => hero({ title: e.target.value })} /><Input label="Headline, second line" value={f.hero.titleAccent} onChange={(e) => hero({ titleAccent: e.target.value })} /><Input className="md:col-span-2" label="Sentence below" value={f.hero.subtitle} onChange={(e) => hero({ subtitle: e.target.value })} /><ImageField label="Background image" value={f.hero.backgroundUrl} onChange={(backgroundUrl) => hero({ backgroundUrl })} /><Check label="Show the 3D solar system" checked={f.hero.show3d} onChange={(e) => hero({ show3d: e.target.checked })} /></fieldset>
      <Rows label="Buttons" items={f.hero.ctas} fields={[['label', 'Text'], ['to', 'Page, such as /kundli']]} onChange={(ctas) => hero({ ctas })} />
      <fieldset><legend className="mb-2 text-lg font-semibold">Sections, in order</legend>{f.sections.map((s, i) => <div key={s.id} className="flex items-center gap-2 border-b border-line"><Check className="flex-1" label={SECTION[s.id] || s.id} checked={s.enabled} onChange={(e) => set({ sections: f.sections.map((x) => (x.id === s.id ? { ...x, enabled: e.target.checked } : x)) })} /><button type="button" className="p-2 disabled:opacity-30" disabled={!i} aria-label={`Move ${SECTION[s.id]} up`} onClick={() => move(i, -1)}><ArrowUp className="size-5" /></button><button type="button" className="p-2 disabled:opacity-30" disabled={i === f.sections.length - 1} aria-label={`Move ${SECTION[s.id]} down`} onClick={() => move(i, 1)}><ArrowDown className="size-5" /></button></div>)}</fieldset>
      <fieldset className="grid gap-4 md:grid-cols-2"><legend className="mb-2 text-lg font-semibold">Announcement bar</legend><Input label="Text" value={f.banner.text} onChange={(e) => set({ banner: { ...f.banner, text: e.target.value } })} /><Input label="Link" value={f.banner.link} onChange={(e) => set({ banner: { ...f.banner, link: e.target.value } })} /><Check label="Show it" checked={f.banner.enabled} onChange={(e) => set({ banner: { ...f.banner, enabled: e.target.checked } })} /></fieldset>
      <div><p className="mb-3 text-haze">Only publish numbers and testimonials you can back up. These sections stay hidden while empty.</p><Rows label="Numbers" items={f.stats} fields={[['value', 'Number'], ['label', 'What it counts']]} onChange={(stats) => set({ stats })} /></div>
      <Rows label="Testimonials" items={f.testimonials} fields={[['text', 'What they said'], ['name', 'Name']]} onChange={(testimonials) => set({ testimonials })} /><Rows label="Questions" items={f.faq} fields={[['q', 'Question'], ['a', 'Answer']]} onChange={(faq) => set({ faq })} /><Area label="Footer text" value={f.footerText} onChange={(e) => set({ footerText: e.target.value })} />
    </div>
  }}</SettingForm>
}

export function Media() {
  const [q, setQ] = useState(''), [page, setPage] = useState(0), [open, setOpen] = useState(null), [ask, setAsk] = useState(null)
  const list = useAdmin('media', { q: q || undefined, page }), up = useAct((f) => uploadFile(f), 'Uploaded')
  const save = useAct(() => put(`/admin/media/${open.id}`, open), 'Saved', () => setOpen(null)), remove = useAct((id) => del(`/admin/media/${id}`), 'File deleted', () => setOpen(null))
  return <><Title action={<UploadButton busy={up.isPending} accept="image/png,image/jpeg,application/pdf" onFile={(f) => up.mutate(f)} />}>Media library</Title><input className="field mb-5 max-w-sm" aria-label="Search files" placeholder="Search files" value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} />
    <Load q={list}>{(d) => <>{d.items.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">{d.items.map((m) => <button key={m.id} type="button" className="panel overflow-hidden text-left hover:border-gold" onClick={() => setOpen(m)}>{m.mime.startsWith('image/') ? <img src={`${m.url}?size=small`} alt={m.altText || ''} loading="lazy" className="aspect-square w-full object-cover" /> : <span className="grid aspect-square place-items-center text-2xl text-haze">PDF</span>}<span className="block truncate px-3 py-2">{m.name}</span></button>)}</div> : <p className="py-12 text-center text-haze">No files. JPG, PNG and PDF up to 5 MB can be uploaded.</p>}{d.total > d.size && <div className="mt-5 flex gap-3"><Button size="sm" kind="line" disabled={!page} onClick={() => setPage(page - 1)}>Previous</Button><Button size="sm" kind="line" disabled={(page + 1) * d.size >= d.total} onClick={() => setPage(page + 1)}>Next</Button></div>}</>}</Load>
    <Dialog open={!!open} onClose={() => setOpen(null)} title="File details">{open && <div className="space-y-4">{open.mime.startsWith('image/') && <img src={`${open.url}?size=small`} alt="" className="max-h-60 rounded" />}<Input label="Name" value={open.name} onChange={(e) => setOpen({ ...open, name: e.target.value })} /><Input label="Folder" value={open.folder} onChange={(e) => setOpen({ ...open, folder: e.target.value })} /><Input label="Description for screen readers" value={open.altText || ''} onChange={(e) => setOpen({ ...open, altText: e.target.value })} /><p className="break-all text-haze">{location.origin}{open.url}<br />{Math.round(open.sizeBytes / 1024)} KB{open.width ? `, ${open.width} × ${open.height}` : ''}</p><div className="flex justify-between"><Button kind="danger" onClick={() => setAsk({ title: 'Delete this file?', text: 'Files that are still used somewhere cannot be deleted.', action: 'Delete file', run: () => remove.mutate(open.id) })}>Delete</Button><Button busy={save.isPending} onClick={() => save.mutate()}>Save</Button></div></div>}</Dialog><Confirm ask={ask} onClose={() => setAsk(null)} /></>
}

export function Seo() {
  const redirects = useAdmin('redirects'), [r, setR] = useState({ fromPath: '', toPath: '' })
  const add = useAct(() => post('/admin/redirects', r), 'Redirect added', () => setR({ fromPath: '', toPath: '' })), remove = useAct((id) => del(`/admin/redirects/${id}`), 'Redirect removed')
  return <><SettingForm name="seo" title="Search engines">{(f, set) => <div className="grid max-w-3xl gap-4"><Input label="Added after every page title" value={f.titleSuffix} onChange={(e) => set({ titleSuffix: e.target.value })} /><Area label="Default description" maxLength={320} value={f.defaultDescription} onChange={(e) => set({ defaultDescription: e.target.value })} /><ImageField label="Default sharing image" value={f.defaultImage} onChange={(defaultImage) => set({ defaultImage })} /><Area label="Extra sitemap paths, one per line" rows={3} value={f.extraSitemapPaths.join('\n')} onChange={(e) => set({ extraSitemapPaths: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })} /><Check label="Let search engines index the site" checked={f.allowIndexing} onChange={(e) => set({ allowIndexing: e.target.checked })} /><p className="text-haze"><a className="link" href="/sitemap.xml">Sitemap</a> and <a className="link" href="/robots.txt">robots.txt</a> update themselves.</p></div>}</SettingForm>
    <h2 className="mt-12 mb-4 text-2xl">Redirects</h2><form className="mb-5 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); add.mutate() }}><Input label="From" required placeholder="/old-page" value={r.fromPath} onChange={(e) => setR({ ...r, fromPath: e.target.value })} /><Input label="To" required placeholder="/new-page" value={r.toPath} onChange={(e) => setR({ ...r, toPath: e.target.value })} /><Button type="submit" busy={add.isPending}>Add redirect</Button></form><Load q={redirects}>{(l) => <Table rows={l} empty="No redirects" columns={[['From', (x) => x.fromPath], ['To', (x) => x.toPath], ['', (x) => <Button size="sm" kind="line" onClick={() => remove.mutate(x.id)}>Remove</Button>]]} />}</Load></>
}
