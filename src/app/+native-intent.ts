import { routeFor } from '@/lib/links'

/** Every link from outside passes the allow list. Anything else opens the home screen. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (/expo-development-client|^exp/.test(path)) return path
  return routeFor(path) ?? '/'
}
