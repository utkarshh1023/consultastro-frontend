import fixtures from './fixtures.json'
import { createServer } from './server.mjs'

/** The demo build's own little server, inside the app. It forgets everything when the app closes, so plain text is enough here. */
const plain = (s: string) => s
const handle = createServer({ ...fixtures, sha: plain, hmac: plain, token: () => Array.from({ length: 4 }, () => Math.random().toString(36).slice(2)).join('') })

export async function answer(url: string, method: string, body: unknown, bearer: string | null) {
  const [path, search = ''] = url.split('?'), q = Object.fromEntries(search.split('&').filter(Boolean).map((p) => p.split('=').map(decodeURIComponent)))
  await new Promise((ok) => { setTimeout(ok, 150) })
  const r = await handle(method, path, q, body === undefined ? {} : JSON.parse(JSON.stringify(body)), bearer ?? undefined)
  return { status: r.status, text: r.body === undefined ? '' : JSON.stringify(r.body) }
}
