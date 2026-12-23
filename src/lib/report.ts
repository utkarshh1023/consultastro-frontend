import * as Application from 'expo-application'
import { Platform } from 'react-native'
import { post } from './api'

let sent = 0
/** Sends a crash to the owner's own server: what broke and where in the code. No names, birth details or answers. */
export function reportError(error: unknown, where: string) {
  const e = error instanceof Error ? error : new Error(String(error))
  if (__DEV__) { console.warn(where, e); return }
  if (++sent > 5) return // a crash loop should not flood the server
  post('/public/app-error', { where: where.slice(0, 80), message: `${e.name}: ${e.message}`.slice(0, 500), stack: (e.stack ?? '').slice(0, 4000), platform: `${Platform.OS} ${Platform.Version}`, version: `${Application.nativeApplicationVersion} (${Application.nativeBuildVersion})` }, { anonymous: true }).catch(() => {})
}

type Handler = (e: unknown, fatal?: boolean) => void
export function watchCrashes() {
  const u = (globalThis as { ErrorUtils?: { getGlobalHandler: () => Handler; setGlobalHandler: (h: Handler) => void } }).ErrorUtils
  if (!u || Platform.OS === 'web') return
  const before = u.getGlobalHandler()
  u.setGlobalHandler((e, fatal) => { reportError(e, fatal ? 'fatal' : 'uncaught'); before(e, fatal) })
}
