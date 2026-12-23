// The contract server over HTTP, for development and end-to-end tests only. The rules are in src/demo/server.mjs.
import { createHash, createHmac, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import { createServer } from '../src/demo/server.mjs'

const hmac = (s) => createHmac('sha256', 'mock_razorpay_secret').update(s).digest('hex')
const handle = createServer({ ...JSON.parse(readFileSync(new URL('../src/demo/fixtures.json', import.meta.url), 'utf8')), hmac, sha: (s) => createHash('sha256').update(s).digest('hex'), token: () => randomBytes(32).toString('base64url') })
export const sign = (order, payment) => hmac(`${order}|${payment}`)

export function start(port = 8099) {
  const server = http.createServer(async (rq, rs) => {
    const url = new URL(rq.url, 'http://x'), path = url.pathname.replace(/^\/api\/v1/, ''), head = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*, Authorization', 'Access-Control-Allow-Methods': '*' }
    if (rq.method === 'OPTIONS') { rs.writeHead(204, head).end(); return }
    let raw = ''
    for await (const c of rq) raw += c
    const r = await handle(rq.method, path, Object.fromEntries(url.searchParams), raw ? JSON.parse(raw) : {}, rq.headers.authorization?.slice(7))
    if (r.lost) { rs.writeHead(200, { ...head, 'Content-Length': 900 }); rs.write('{'); setTimeout(() => rq.socket.destroy(), 50); return } // done, but the answer is lost halfway
    rs.writeHead(r.status, head)
    rs.end(r.body === undefined ? '' : JSON.stringify(r.body))
  })
  return new Promise((ok) => { server.listen(port, () => ok(server)) })
}
if (process.argv[1]?.endsWith('mock-api.mjs')) { await start(Number(process.env.PORT || 8099)); console.log('Mock API on http://localhost:8099/api/v1') }
