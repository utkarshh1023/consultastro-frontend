/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { get, post, refresh, setToken, whenSignedOut } from './api'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const readLang = () => { try { return localStorage.getItem('lang') === 'hi' ? 'hi' : 'en' } catch { return 'en' } }

const readTheme = () => { try { return localStorage.getItem('theme') === 'light' ? 'light' : 'dark' } catch { return 'dark' } }

/** What the site shows until the owner's settings arrive, or while the server is unreachable. */
export const FALLBACK = {
  site: { brand: 'consultASTRO', email: '', phone: '', whatsapp: '', address: '', social: {}, flags: { ai: true, kundli: true, matching: true, booking: true }, bookingPolicy: '', refundPolicy: '' },
  homepage: {
    banner: { enabled: false },
    hero: {
      title: 'Decode Your Destiny.', titleAccent: 'Understand Your Universe.', subtitle: 'Ancient Vedic Wisdom Meets Artificial Intelligence.', show3d: true,
      ctas: [{ label: 'Generate Your Kundli', to: '/kundli' }, { label: 'Explore AI Astrology', to: '/ai-astrology' }, { label: 'Book Expert Consultation', to: '/services' }],
    },
    sections: ['today', 'explorer', 'services', 'stats', 'nakshatras', 'articles', 'testimonials', 'faq'].map((id) => ({ id, enabled: true })),
    stats: [], testimonials: [], faq: [], footerText: '',
  },
  seo: { titleSuffix: ' | consultASTRO', defaultDescription: 'Vedic Kundli, dasha and compatibility calculations with AI explanations and human consultations.', defaultImage: '', allowIndexing: true },
  astrology: { defaultAyanamsa: 'LAHIRI', ayanamsas: ['LAHIRI', 'RAMAN', 'KRISHNAMURTI'], chartStyles: ['north', 'south', 'east'], vargas: ['D1', 'D9', 'D10', 'D7', 'D12'] },
}

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(readLang)
  const [theme, setTheme] = useState(readTheme)
  const [user, setUser] = useState(undefined) // undefined: still checking
  const client = useQueryClient()
  const site = useQuery({ queryKey: ['site'], queryFn: () => get('/public/site'), staleTime: 60_000 })

  useEffect(() => {
    whenSignedOut(() => setUser(null))
    refresh().then(setUser).catch(() => setUser(null))
  }, [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f3f6fd' : '#0a0e24')
    try { localStorage.setItem('theme', theme) } catch { /* private mode */ }
  }, [theme])

  const toggleTheme = useCallback(() => setTheme((v) => (v === 'light' ? 'dark' : 'light')), [])
  const setLang = useCallback((l) => {
    setLangState(l)
    try { localStorage.setItem('lang', l) } catch { /* private mode */ }
  }, [])
  const enter = useCallback((s) => { setToken(s.accessToken); setUser(s.user); return s.user }, [])
  const signOut = useCallback(async () => {
    await post('/auth/logout').catch(() => {})
    setToken(null)
    setUser(null)
    client.removeQueries({ predicate: (q) => q.queryKey[0] !== 'site' && q.queryKey[0] !== 'public' })
  }, [client])

  const value = useMemo(() => ({
    lang, setLang, theme, toggleTheme, t: (en, hi) => (lang === 'hi' && hi ? hi : en), user, setUser, enter, signOut,
    ...FALLBACK, ...(site.data || {}), siteReady: !site.isPending,
  }), [lang, setLang, theme, toggleTheme, user, enter, signOut, site.data, site.isPending])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Sets title and social tags for the current page, plus optional structured data. */
export function useSeo({ title, description, image, canonical, noindex, jsonLd } = {}) {
  const { seo } = useApp()
  const ld = jsonLd ? JSON.stringify(jsonLd) : ''
  useEffect(() => {
    document.title = title ? title + seo.titleSuffix : `consultASTRO${seo.titleSuffix}`
    const tag = (sel, make, attr, value) => {
      let el = document.head.querySelector(sel)
      if (!value) { el?.remove(); return }
      if (!el) { el = make(); document.head.append(el) }
      el.setAttribute(attr, value)
    }
    const meta = (key, name, value) => tag(`meta[${key}="${name}"]`, () => { const m = document.createElement('meta'); m.setAttribute(key, name); return m }, 'content', value)
    const text = description || seo.defaultDescription
    meta('name', 'description', text)
    meta('property', 'og:title', title || 'consultASTRO')
    meta('property', 'og:description', text)
    meta('property', 'og:image', image || seo.defaultImage)
    meta('name', 'robots', noindex || !seo.allowIndexing ? 'noindex' : '')
    tag('link[rel="canonical"]', () => { const l = document.createElement('link'); l.rel = 'canonical'; return l }, 'href', canonical || location.origin + location.pathname)
    let script
    if (ld) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.textContent = ld.replace(/</g, '\\u003c')
      document.head.append(script)
    }
    return () => script?.remove()
  }, [title, description, image, canonical, noindex, ld, seo])
}
