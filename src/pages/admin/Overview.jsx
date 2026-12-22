import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { indiaDate, money, rupees } from '../../lib/format'
import { Load } from '../../ui/kit'
import { Table, Title, useAdmin } from './parts'

function range(key, custom) {
  const today = indiaDate()
  return { today: [today, today], 7: [indiaDate(-6), today], 30: [indiaDate(-29), today], month: [`${today.slice(0, 8)}01`, today], year: [`${today.slice(0, 4)}-01-01`, today], custom }[key]
}

function Chart({ title, data, format = String, bar }) {
  const rows = data.map((d) => ({ ...d, value: Number(d.value) }))
  const axes = <><CartesianGrid vertical={false} stroke="var(--color-line)" /><XAxis dataKey="period" tick={{ fill: 'var(--color-haze)', fontSize: 13 }} tickLine={false} axisLine={false} minTickGap={24} /><YAxis width={64} allowDecimals={false} tick={{ fill: 'var(--color-haze)', fontSize: 13 }} tickLine={false} axisLine={false} tickFormatter={format} /><Tooltip cursor={{ fill: 'var(--color-dusk)', stroke: 'var(--color-line)' }} contentStyle={{ background: 'var(--color-ink)', border: '1px solid var(--color-line)', borderRadius: 6 }} labelStyle={{ color: 'var(--color-moon)' }} itemStyle={{ color: 'var(--color-moon)' }} formatter={(v) => [format(v), title]} /></>
  return <figure className="panel p-5"><figcaption className="mb-3 font-semibold">{title}</figcaption>{rows.length ? <div className="h-60"><ResponsiveContainer>{bar ? <BarChart data={rows}>{axes}<Bar dataKey="value" fill="var(--color-violet)" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} /></BarChart> : <AreaChart data={rows}>{axes}<Area dataKey="value" stroke="var(--color-gold)" strokeWidth={2} fill="var(--color-gold)" fillOpacity={0.12} dot={rows.length < 3} isAnimationActive={false} /></AreaChart>}</ResponsiveContainer></div> : <p className="grid h-60 place-items-center text-haze">No records in this period</p>}</figure>
}

export default function Overview() {
  const [key, setKey] = useState('30'), [custom, setCustom] = useState([indiaDate(-29), indiaDate()])
  const [from, to] = range(key, custom)
  const q = useAdmin('dashboard', { from, to })
  return (
    <>
      <Title action={<div className="flex flex-wrap items-center gap-2"><select aria-label="Period" className="field w-auto" value={key} onChange={(e) => setKey(e.target.value)}>{[['today', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['month', 'This month'], ['year', 'This year'], ['custom', 'Custom dates']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>{key === 'custom' && custom.map((d, i) => <input key={i} aria-label={i ? 'To' : 'From'} type="date" className="field w-auto" value={d} onChange={(e) => e.target.value && setCustom(custom.map((x, j) => (j === i ? e.target.value : x)))} />)}</div>}>Overview</Title>
      <Load q={q}>{(d) => {
        const sum = (l, k, c) => Number(l.find((x) => x.currency === c)?.[k] || 0), currencies = [...new Set(['INR', ...d.money.map((m) => m.currency), ...d.refunds.map((m) => m.currency)])]
        const all = (k) => currencies.map((c) => money(k(c), c)).join(' + ')
        const paid = d.money.reduce((n, m) => n + m.payments, 0)
        const tiles = [['Gross revenue', all((c) => sum(d.money, 'gross', c))], ['Refunds', all((c) => sum(d.refunds, 'total', c))], ['Net revenue', all((c) => sum(d.money, 'gross', c) - sum(d.refunds, 'total', c))], ['Successful payments', paid], ['Payments left open', d.openPayments], ['Bookings', d.bookings.total], ['Pending bookings', d.bookings.pending], ['Completed', d.bookings.completed], ['Cancelled', d.bookings.cancelled], ['Bookings that paid', d.bookings.total ? `${Math.round((d.bookings.paid / d.bookings.total) * 100)}%` : '–'], ['New customers', d.customers.fresh], ['All customers', d.customers.total], ['AI answers', d.aiCalls]]
        const a = d.attention, todo = [[d.bookings.needsReschedule, 'paid bookings need a new time', 'bookings'], [a.messages, 'messages wait for a reply', 'customers'], [a.deletions, 'deletion requests wait', 'customers'], [a.failedNotifications, 'notifications failed this week', 'notifications'], [a.pendingRefunds, 'refunds are not confirmed yet', 'payments']].filter(([n]) => Number(n) > 0)
        return <div className="space-y-6">
          {todo.length > 0 && <ul className="panel border-gold/60 px-5 py-3">{todo.map(([n, s, to2]) => <li key={s} className="py-1"><Link className="link" to={`/admin/${to2}`}>{n} {s}</Link></li>)}</ul>}
          <dl className="panel grid grid-cols-2 gap-x-6 gap-y-5 p-6 md:grid-cols-4 xl:grid-cols-5">{tiles.map(([l, v]) => <div key={l}><dt className="text-haze">{l}</dt><dd className="text-xl font-semibold tabular-nums">{v}</dd></div>)}</dl>
          <div className="grid gap-6 xl:grid-cols-2"><Chart title="Revenue in rupees" data={d.revenueSeries} format={(v) => rupees(v)} /><Chart title="Bookings" data={d.bookingSeries} bar /><Chart title="New customers" data={d.customerSeries} bar /><div><h2 className="mb-3 font-sans text-lg font-semibold">Services in this period</h2><Table rows={d.services.map((s) => ({ ...s, id: s.name }))} empty="No bookings in this period" columns={[['Service', (r) => r.name], ['Bookings', (r) => r.bookings], ['Paid value', (r) => rupees(r.revenue)]]} /></div></div>
          <p className="text-haze">Days are counted in India time. Every figure is read from the database. Site traffic is not shown because no analytics service is connected.</p>
        </div>
      }}</Load>
    </>
  )
}
