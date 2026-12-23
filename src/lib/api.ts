import { API } from './config'

/** A failure carrying the server's own words, which it writes to be shown to people. */
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
  }
}

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: unknown; params?: Record<string, unknown>; anonymous?: boolean; timeout?: number }

let accessToken: string | null = null
let renew: (() => Promise<boolean>) | null = null

/** The access token lives only in memory. The session store renews it. */
export const setAccessToken = (t: string | null) => { accessToken = t }
export const hasAccessToken = () => accessToken !== null
export const onExpired = (fn: () => Promise<boolean>) => { renew = fn }

export function query(params?: Record<string, unknown>) {
  const p = Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== '')
  return p.length ? `?${p.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&')}` : ''
}

/** The whole answer is read here, so a connection lost halfway through counts as lost and the time limit covers it too. */
async function send(path: string, o: Options): Promise<{ status: number; text: string }> {
  if (process.env.EXPO_PUBLIC_DEMO === '1') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- inside the condition, so real releases do not contain it
    return require('../demo/local').answer(path + query(o.params), o.method ?? 'GET', o.body, o.anonymous ? null : accessToken)
  }
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), o.timeout ?? 20_000)
  try {
    const r = await fetch(API + path + query(o.params), {
      method: o.method ?? 'GET',
      credentials: 'omit', // the app signs in with tokens, never with the website's cookies
      headers: {
        Accept: 'application/json',
        ...(o.body !== undefined && { 'Content-Type': 'application/json' }),
        ...(!o.anonymous && accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: o.body === undefined ? undefined : JSON.stringify(o.body),
      signal: abort.signal,
    })
    return { status: r.status, text: await r.text() }
  } catch {
    throw new ApiError(0, abort.signal.aborted ? 'TIMEOUT' : 'OFFLINE', abort.signal.aborted ? 'The server took too long to answer. Please try again.' : 'Cannot reach the server. Check your connection and try again.')
  } finally {
    clearTimeout(timer)
  }
}

export async function api<T = void>(path: string, o: Options = {}): Promise<T> {
  let r = await send(path, o)
  if (r.status === 401 && !o.anonymous && renew) {
    const e = failure(r)
    // Only a missing or expired token is worth renewing; a wrong password is also a 401.
    if (e.code !== 'UNAUTHENTICATED' || !(await renew())) throw e
    r = await send(path, o)
  }
  if (r.status >= 400) throw failure(r)
  try {
    return (r.text ? JSON.parse(r.text) : undefined) as T
  } catch {
    throw failure({ status: 502, text: '' }) // a web page where our data should be: a captive Wi-Fi login, for example
  }
}

function failure(r: { status: number; text: string }) {
  try {
    const d = JSON.parse(r.text)
    if (d?.message) return new ApiError(r.status, d.code ?? 'ERROR', d.message, d.fields ?? {})
  } catch { /* not ours: a gateway page, for example */ }
  return new ApiError(r.status, 'ERROR', 'The server could not complete this. Please try again.')
}

export const get = <T>(path: string, params?: Record<string, unknown>) => api<T>(path, { params })
export const post = <T = void>(path: string, body?: unknown, o?: Options) => api<T>(path, { ...o, method: 'POST', body })
export const put = <T = void>(path: string, body?: unknown) => api<T>(path, { method: 'PUT', body })
export const del = <T = void>(path: string) => api<T>(path, { method: 'DELETE' })

export function message(e: unknown) {
  if (!(e instanceof ApiError)) return 'Something went wrong. Please try again.'
  const f = Object.entries(e.fields)
  return f.length ? `${e.message}: ${f.map(([k, v]) => `${k} ${v}`).join(', ')}` : e.message
}
export const isOffline = (e: unknown) => e instanceof ApiError && e.status === 0
