// Serves the exported browser build and opens it at phone size. Used by run.mjs and shots.mjs.
import { createReadStream, existsSync, statSync } from 'node:fs'
import http from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { start } from './mock-api.mjs'

const root = fileURLToPath(new URL('../dist/web', import.meta.url)), TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json' }
export const API = 'http://localhost:8099/api/v1', APP = 'http://localhost:8098'
export const call = (path, body) => fetch(API + path, { method: body === undefined ? 'GET' : 'POST', body: body && JSON.stringify(body) }).then((r) => r.text()).then((t) => (t ? JSON.parse(t) : null))

export async function launch() {
  if (!existsSync(root)) throw new Error('Build the browser version first: npm run e2e:build')
  const api = await start()
  const web = http.createServer((rq, rs) => { const f = join(root, normalize(decodeURIComponent(rq.url.split('?')[0]))), file = existsSync(f) && statSync(f).isFile() ? f : join(root, 'index.html'); rs.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }); createReadStream(file).pipe(rs) })
  await new Promise((ok) => { web.listen(8098, ok) })
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
  return { browser, stop: async () => { await browser.close(); web.close(); api.close(); api.closeAllConnections() } }
}
export async function phone(browser, { width = 390, height = 844, scale = 2, settings = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: true, isMobile: true, locale: 'en-IN', timezoneId: 'Asia/Kolkata' })
  await ctx.addInitScript((s) => { if (!localStorage.getItem('settings')) localStorage.setItem('settings', JSON.stringify({ state: s, version: 0 })) }, { onboarded: true, lang: 'en', theme: 'dark', ...settings })
  const page = await ctx.newPage()
  page.problems = []
  page.on('pageerror', (e) => page.problems.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|WebSocket|Unknown event handler property/.test(m.text())) page.problems.push(m.text().slice(0, 300)) })
  return page
}
