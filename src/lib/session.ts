import { create } from 'zustand'
import { ApiError, onExpired, post, setAccessToken } from './api'
import { queryClient } from './client'
import { readSecret, writeSecret } from './secure'
import type { Session, User } from './types'

const TOKEN = 'refresh_token', WHO = 'user'

type State = {
  user: User | null | undefined // undefined: still checking
  start: () => Promise<void>
  enter: (s: Session) => Promise<void>
  setUser: (u: User) => void
  signOut: () => Promise<void>
}

let refreshToken: string | null = null
let renewing: Promise<boolean> | null = null
let beforeSignOut: (() => Promise<unknown>) | null = null
export const onSignOut = (fn: () => Promise<unknown>) => { beforeSignOut = fn }

export const useSession = create<State>()((set, state) => ({
  user: undefined,

  /** Opens with the saved profile at once, so a phone without signal still shows the person's own app. */
  async start() {
    refreshToken = await readSecret(TOKEN)
    if (!refreshToken) { set({ user: null }); return }
    const saved = await readSecret(WHO)
    if (saved) try { set({ user: JSON.parse(saved) }) } catch { /* renewed below */ }
    await renew()
    if (state().user === undefined) set({ user: null })
  },

  async enter(s) {
    await keep(s)
    queryClient.removeQueries({ queryKey: ['me'] })
    set({ user: s.user })
  },

  setUser(user) {
    set({ user })
    writeSecret(WHO, JSON.stringify(user)).catch(() => {})
  },

  async signOut() {
    await beforeSignOut?.().catch(() => {})
    const token = refreshToken
    await forget()
    // The phone has already forgotten the session. If this call is lost the server ends it at its expiry date.
    if (token) await post('/auth/mobile/logout', { refreshToken: token }, { anonymous: true }).catch(() => {})
  },
}))

/** The new token is stored before anything uses it: the server retires the old one within seconds. */
async function keep(s: Session) {
  if (s.refreshToken) {
    refreshToken = s.refreshToken
    await writeSecret(TOKEN, s.refreshToken)
  }
  await writeSecret(WHO, JSON.stringify(s.user))
  setAccessToken(s.accessToken)
}

async function forget() {
  refreshToken = null
  setAccessToken(null)
  queryClient.removeQueries({ queryKey: ['me'] })
  useSession.setState({ user: null })
  await Promise.all([writeSecret(TOKEN, null), writeSecret(WHO, null)])
}

/** One renewal at a time, however many requests failed together. */
function renew(): Promise<boolean> {
  if (!refreshToken) return Promise.resolve(false)
  renewing ??= (async () => {
    try {
      const s = await post<Session>('/auth/mobile/refresh', { refreshToken }, { anonymous: true })
      await keep(s)
      useSession.setState({ user: s.user })
      return true
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) await forget() // truly ended; being offline is not
      return false
    } finally {
      renewing = null
    }
  })()
  return renewing
}
onExpired(renew)

export const signIn = (email: string, password: string, code?: string) => post<Session>('/auth/mobile/login', { email: email.trim(), password, code }, { anonymous: true })
export const register = (b: { email: string; password: string; fullName: string; phone: string; language: string }) => post<Session>('/auth/mobile/register', b, { anonymous: true })
