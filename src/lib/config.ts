import Constants from 'expo-constants'

const trim = (s: string) => s.replace(/\/+$/, '')

/** Only public values belong here. The Razorpay key id arrives from the server with each order. */
export const API_ORIGIN = trim(process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080')
export const API = `${API_ORIGIN}/api/v1`
export const SITE_URL = trim(process.env.EXPO_PUBLIC_SITE_URL || '')
export const EAS_PROJECT_ID: string | undefined = Constants.expoConfig?.extra?.eas?.projectId || undefined

/** The demo build: an app to look at before the server is live. It talks to nobody and says so on every screen. */
export const DEMO = process.env.EXPO_PUBLIC_DEMO === '1'

/** A release build must never talk to a server in the clear. */
export const configProblem = !DEMO && !__DEV__ && !API.startsWith('https://') && !API.startsWith('http://localhost:') ? 'This build has no secure server address. Set EXPO_PUBLIC_API_URL and build again.' : null

/** Images saved by the site are either full https addresses or paths on the API. Old file names such as "career.jpg" have no address. */
export function imageUrl(u?: string | null) {
  if (!u) return null
  if (u.startsWith('https://')) return u
  return u.startsWith('/api/') ? API_ORIGIN + u : null
}
