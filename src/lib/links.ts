import { router } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { Linking } from 'react-native'
import { SITE_URL } from './config'

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*'
const ROUTES: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^\/$/, () => '/'], [/^\/(?:services|pricing)$/, () => '/explore'], [new RegExp(`^/services/(${SLUG})$`), (m) => `/services/${m[1]}`],
  [/^\/articles$/, () => '/articles'], [new RegExp(`^/articles/(${SLUG})$`), (m) => `/articles/${m[1]}`], [new RegExp(`^/p/(${SLUG})$`), (m) => `/p/${m[1]}`],
  [/^\/(privacy|terms|about)$/, (m) => `/p/${m[1]}`], [/^\/kundli$/, () => '/kundli'], [/^\/compatibility$/, () => '/match'], [/^\/(?:contact|faq)$/, () => '/support'], [/^\/ai-astrology$/, () => '/ask'],
  [/^\/(?:bookings|dashboard\/bookings)$/, () => '/bookings'], [/^\/dashboard\/payments$/, () => '/account/payments'], [/^\/dashboard\/reports$/, () => '/account/reports'], [/^\/(?:profile|dashboard|dashboard\/profile)$/, () => '/profile'],
  [/^\/notifications$/, () => '/account/notifications'],
]

/**
 * The screen a link may open, or null. Links arrive from messages and other apps, so only these pages can be reached, query
 * strings are dropped, and nothing about a payment is ever believed because a link says so.
 */
export function routeFor(url: string): string | null {
  let path = url.trim()
  const own = /^consultastro:\/\/\/?/i.exec(path)
  if (own) path = `/${path.slice(own[0].length)}`
  else if (/^https:/i.test(path)) {
    if (!SITE_URL || !(path === SITE_URL || path.startsWith(`${SITE_URL}/`))) return null
    path = path.slice(SITE_URL.length) || '/'
  }
  if (!path.startsWith('/') || path.startsWith('//')) return null
  path = path.split(/[?#]/)[0].replace(/(.)\/+$/, '$1')
  for (const [r, to] of ROUTES) { const m = r.exec(path); if (m) return to(m) }
  return null
}

export function openLink(url: string) {
  const to = routeFor(url)
  if (to) { router.push(to as never); return }
  if (/^(mailto|tel):/i.test(url)) { Linking.openURL(url).catch(() => {}); return }
  const web = url.startsWith('/') && !url.startsWith('//') && SITE_URL ? SITE_URL + url : url
  if (/^https:\/\//i.test(web)) WebBrowser.openBrowserAsync(web).catch(() => {})
}
export const share = (path: string) => (SITE_URL ? SITE_URL + path : '')
