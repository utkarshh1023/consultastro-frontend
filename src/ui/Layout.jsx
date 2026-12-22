import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { useApp } from '../lib/app'
import { Button, cx } from './kit'

export function Logo({ className }) {
  const { site } = useApp()
  return (
    <Link to="/" className={cx('flex items-center gap-2 font-display text-xl max-[350px]:text-base sm:gap-3 sm:text-2xl', className)}>
      {site.logoUrl ? <img src={site.logoUrl} alt="" className="h-9" /> : <svg viewBox="0 0 32 32" className="size-8 text-gold" aria-hidden><path d="M16 3 29 16 16 29 3 16Z M9.500 9.500 22.500 22.500 M22.500 9.500 9.500 22.500" fill="none" stroke="currentColor" strokeWidth="1.400" /></svg>}
      {site.brand}
    </Link>
  )
}

export function ThemeButton() {
  const { theme, toggleTheme, t } = useApp()
  const light = theme === 'light', label = light ? t('Use dark theme', 'डार्क थीम') : t('Use light theme', 'लाइट थीम'), Icon = light ? Moon : Sun
  return <button type="button" onClick={toggleTheme} aria-label={label} title={label} className="grid size-11 shrink-0 place-items-center rounded hover:text-gold"><Icon className="size-5" aria-hidden /></button>
}

export default function Layout({ children }) {
  const { t, lang, setLang, user, site, homepage } = useApp()
  const { pathname } = useLocation()
  const [openAt, setOpenAt] = useState(null) // the path the menu was opened on, so following a link closes it
  const open = openAt === pathname
  const nav = [['/kundli', t('Kundli', 'कुंडली')], ['/ai-astrology', t('AI astrology', 'AI ज्योतिष')], ['/compatibility', t('Compatibility', 'गुण मिलान')], ['/services', t('Consultations', 'परामर्श')], ['/articles', t('Learn', 'ज्ञान')]]
  const more = [
    [t('Your chart', 'आपकी कुंडली'), [['/kundli', t('Kundli generator', 'कुंडली बनाएँ')], ['/dasha', t('Dasha analysis', 'दशा विश्लेषण')], ['/nakshatras', t('Nakshatras', 'नक्षत्र')], ['/planets', t('Navagraha', 'नवग्रह')], ['/compatibility', t('Marriage compatibility', 'विवाह मिलान')]]],
    [t('Guidance', 'मार्गदर्शन'), [['/career-astrology', t('Career', 'करियर')], ['/education-astrology', t('Education', 'शिक्षा')], ['/finance-astrology', t('Finance', 'धन')], ['/astrologers', t('Our astrologers', 'हमारे ज्योतिषी')], ['/pricing', t('Pricing', 'शुल्क')], ['/courses', t('Courses', 'पाठ्यक्रम')]]],
    [t('Company', 'हमारे बारे में'), [['/about', t('About', 'परिचय')], ['/contact', t('Contact', 'संपर्क')], ['/faq', t('Questions', 'प्रश्न')], ['/privacy', t('Privacy policy', 'गोपनीयता')], ['/terms', t('Terms', 'शर्तें')], ['/admin/login', t('Admin login', 'एडमिन लॉगिन')]]],
  ]
  const account = user ? [user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard', user.role === 'SUPER_ADMIN' ? t('Admin', 'एडमिन') : t('My account', 'मेरा खाता')] : ['/login', t('Sign in', 'साइन इन')]
  const social = Object.entries(site.social || {}).filter(([, v]) => /^https:\/\//.test(v))
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-gold focus:p-3 focus:text-night">{t('Skip to content', 'मुख्य सामग्री')}</a>
      {homepage.banner?.enabled && homepage.banner.text && <div className="bg-gold px-4 py-2 text-center font-medium text-night">{homepage.banner.link ? <a href={homepage.banner.link} className="underline">{homepage.banner.text}</a> : homepage.banner.text}</div>}
      <header className="sticky top-0 z-40 border-b border-line bg-night/90 backdrop-blur-md">
        <div className="wrap flex h-18 items-center gap-2 lg:gap-8">
          <Logo />
          <nav className="ml-auto hidden items-center gap-7 lg:flex" aria-label={t('Main', 'मुख्य')}>
            {nav.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => cx('py-2', isActive ? 'text-gold' : 'hover:text-gold')}>{label}</NavLink>)}
          </nav>
          <div className="ml-auto flex items-center sm:gap-2 lg:ml-0">
            <ThemeButton />
            <button type="button" lang={lang === 'hi' ? 'en' : 'hi'} onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')} className="min-h-11 rounded px-2 hover sm:px-3:text-gold">{lang === 'hi' ? 'English' : 'हिंदी'}</button>
            {!user && <Link to="/admin/login" className="hidden px-2 py-2 hover:text-gold md:block">{t('Admin', 'एडमिन')}</Link>}
            <Button kind="line" size="sm" to={account[0]} className="hidden sm:inline-flex">{account[1]}</Button>
            <button type="button" className="grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={t('Menu', 'मेन्यू')} onClick={() => setOpenAt(open ? null : pathname)}>{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        {open && <nav id="menu" className="wrap max-h-[calc(100dvh-4.5rem)] overflow-auto border-t border-line py-4 lg:hidden">{[...nav, account, ...(user ? [] : [['/admin/login', t('Admin login', 'एडमिन लॉगिन')]]), ...more[1][1], ...more[2][1]].map(([to, label]) => <NavLink key={to} to={to} className="block border-b border-line/60 py-3 text-lg">{label}</NavLink>)}</nav>}
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="border-t border-line bg-ink">
        <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-haze">{homepage.footerText || t('Vedic charts calculated with care, explained in plain language.', 'सावधानी से गणित कुंडली, सरल भाषा में व्याख्या।')}</p>
            {social.length > 0 && <p className="mt-4 flex gap-4">{social.map(([k, v]) => <a key={k} href={v} className="link capitalize" rel="noreferrer" target="_blank">{k}</a>)}</p>}
          </div>
          {more.map(([title, links]) => <nav key={title} aria-label={title}><h2 className="font-sans text-lg font-semibold">{title}</h2><ul className="mt-3 space-y-2">{links.map(([to, label]) => <li key={to}><Link to={to} className="text-haze hover:text-gold">{label}</Link></li>)}</ul></nav>)}
        </div>
        <div className="wrap border-t border-line py-6 text-haze">
          <p>{t('Astrology is a tradition of belief and reflection. Nothing here replaces medical, legal or financial advice.', 'ज्योतिष आस्था और चिंतन की परंपरा है। यह चिकित्सा, कानूनी या वित्तीय सलाह का विकल्प नहीं है।')}</p>
          <p className="mt-2">© {new Date().getFullYear()} {site.brand}. {t('Place data: GeoNames, CC BY 4.0.', 'स्थान डेटा: GeoNames, CC BY 4.0।')}</p>
        </div>
      </footer>
    </div>
  )
}
