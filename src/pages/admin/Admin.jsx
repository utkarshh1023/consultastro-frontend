import { lazy, Suspense, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { BarChart3, Bell, Bot, CalendarDays, CreditCard, FileText, Globe2, Image, LayoutDashboard, LayoutTemplate, ListChecks, Menu, Moon, Newspaper, Orbit, PanelLeftClose, Percent, Search, Settings2, ShieldCheck, Sparkles, Sun, Users, UserStar } from 'lucide-react'
import { useApp, useSeo } from '../../lib/app'
import { Button, Loading, cx } from '../../ui/kit'
import { Logo } from '../../ui/Layout'
import Security from '../account/Security'

const from = (load, key) => lazy(() => load().then((m) => ({ default: m[key] })))
const ops = () => import('./Operations'), cms = () => import('./Content'), sys = () => import('./System')
const Overview = lazy(() => import('./Overview'))
const P = { Bookings: from(ops, 'Bookings'), Payments: from(ops, 'Payments'), Customers: from(ops, 'Customers'), Astrologers: from(ops, 'Astrologers'), Services: from(ops, 'Services'), Coupons: from(ops, 'Coupons'), Items: from(cms, 'Items'), Homepage: from(cms, 'Homepage'), Media: from(cms, 'Media'), Seo: from(cms, 'Seo'), Ai: from(sys, 'Ai'), Astrology: from(sys, 'Astrology'), Notifications: from(sys, 'Notifications'), Reports: from(sys, 'Reports'), Audit: from(sys, 'Audit'), SiteSettings: from(sys, 'SiteSettings') }

const NAV = [['', 'Overview', LayoutDashboard], ['website', 'Website', LayoutTemplate], ['pages', 'Pages', FileText], ['articles', 'Articles', Newspaper], ['services', 'Services', Sparkles], ['customers', 'Customers', Users], ['bookings', 'Bookings', CalendarDays], ['payments', 'Payments', CreditCard], ['astrologers', 'Astrologers', UserStar], ['ai', 'AI control centre', Bot], ['astrology', 'Astrology engine', Orbit], ['media', 'Media library', Image], ['coupons', 'Coupons', Percent], ['notifications', 'Notifications', Bell], ['seo', 'SEO', Search], ['reports', 'Reports', BarChart3], ['audit', 'Audit log', ListChecks], ['settings', 'Settings', Settings2], ['security', 'Admin security', ShieldCheck]]
const read = (k) => { try { return localStorage.getItem(k) === '1' } catch { return false } }
const write = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0') } catch { /* private mode */ } }

export default function Admin() {
  const { signOut, user } = useApp()
  const { pathname } = useLocation()
  const [light, setLight] = useState(() => read('admin-light')), [slim, setSlim] = useState(() => read('admin-slim')), [open, setOpen] = useState(false)
  useSeo({ title: 'Admin', noindex: true })
  return (
    <div className={cx('min-h-dvh lg:grid', light && 'light', slim ? 'lg:grid-cols-[4.5rem_minmax(0,1fr)]' : 'lg:grid-cols-[15.5rem_minmax(0,1fr)]')}>
      <aside className={cx('z-30 flex-col border-r border-line bg-ink lg:sticky lg:top-0 lg:flex lg:h-dvh', open ? 'fixed inset-0 flex' : 'hidden')}>
        <div className="flex h-16 items-center justify-between overflow-hidden px-4"><Logo className={cx('!text-xl', slim && 'lg:w-8 lg:overflow-hidden')} /><button type="button" className="p-2 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><PanelLeftClose /></button></div>
        <nav className="flex-1 overflow-y-auto px-2 pb-4" aria-label="Admin">{NAV.map(([to, label, Icon]) => <NavLink key={to} end={!to} to={`/admin${to && `/${to}`}`} title={label} onClick={() => setOpen(false)} className={({ isActive }) => cx('flex min-h-10 items-center gap-3 rounded-md px-3', isActive ? 'bg-dusk font-semibold text-gold' : 'text-haze hover:text-moon')}><Icon className="size-5 shrink-0" aria-hidden /><span className={cx(slim && 'lg:sr-only')}>{label}</span></NavLink>)}</nav>
        <button type="button" className="hidden border-t border-line p-4 text-left text-haze lg:block" onClick={() => { setSlim(!slim); write('admin-slim', !slim) }} aria-label={slim ? 'Expand menu' : 'Collapse menu'}><PanelLeftClose className={cx('size-5', slim && 'rotate-180')} /></button>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-night px-5"><button type="button" className="p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button><span className="ml-auto hidden text-haze sm:block">{user.email}</span><button type="button" className="p-2" onClick={() => { setLight(!light); write('admin-light', !light) }} aria-label={light ? 'Use dark theme' : 'Use light theme'}>{light ? <Moon className="size-5" /> : <Sun className="size-5" />}</button><Button size="sm" kind="line" to="/"><Globe2 className="size-4" />View site</Button><Button size="sm" kind="line" onClick={signOut}>Sign out</Button></header>
        <main className="p-5 lg:p-8" key={pathname}><Suspense fallback={<Loading />}><Routes>
          <Route index element={<Overview />} /><Route path="dashboard" element={<Overview />} />
          <Route path="website" element={<P.Homepage />} /><Route path="pages" element={<P.Items type="pages" />} /><Route path="articles" element={<P.Items type="articles" />} />
          <Route path="services" element={<P.Services />} /><Route path="customers" element={<P.Customers />} /><Route path="bookings" element={<P.Bookings />} /><Route path="payments" element={<P.Payments />} /><Route path="astrologers" element={<P.Astrologers />} />
          <Route path="ai" element={<P.Ai />} /><Route path="astrology" element={<P.Astrology />} /><Route path="media" element={<P.Media />} /><Route path="coupons" element={<P.Coupons />} /><Route path="notifications" element={<P.Notifications />} /><Route path="seo" element={<P.Seo />} />
          <Route path="reports" element={<P.Reports />} /><Route path="audit" element={<P.Audit />} /><Route path="settings" element={<P.SiteSettings />} /><Route path="security" element={<Security />} />
        </Routes></Suspense></main>
      </div>
    </div>
  )
}
