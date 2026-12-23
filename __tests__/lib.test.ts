import { dateIn, degrees, money, rupees } from '@/lib/format'
import { parseHtml, parseMarkdown } from '@/lib/html'
import { imageUrl } from '@/lib/config'
import { contactSchema, password, toDate, toTime } from '@/lib/validate'
import { escape } from '@/lib/pdf'

describe('links from outside', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- the module reads its settings when it loads
  const load = (site: string) => { jest.resetModules(); process.env.EXPO_PUBLIC_SITE_URL = site; let f!: (u: string) => string | null; jest.isolateModules(() => { jest.doMock('@/lib/config', () => ({ SITE_URL: site })); f = require('@/lib/links').routeFor }); return f }
  const route = load('https://site.example')
  it('opens known pages', () => {
    expect(route('consultastro://services/career-consultation')).toBe('/services/career-consultation')
    expect(route('https://site.example/articles/sun-moon?utm=x')).toBe('/articles/sun-moon')
    expect(route('/dashboard/bookings')).toBe('/bookings')
    expect(route('https://site.example')).toBe('/')
  })
  it.each(['https://evil.example/services/a', 'https://site.example.evil.com/services/a', '//evil.example', 'javascript:alert(1)', 'consultastro://pay/12', 'consultastro://services/../account/privacy', 'http://site.example/services/a', 'consultastro://account/security'])('refuses %s', (u) => { expect(route(u)).toBeNull() })
})

describe('birth details', () => {
  it('accepts only real days', () => {
    expect(toDate('29', '2', '2024')).toBe('2024-02-29')
    expect(toDate('29', '2', '2023')).toBeNull()
    expect(toDate('31', '4', '1990')).toBeNull()
    expect(toDate('1', '1', '1799')).toBeNull()
    expect(toDate('1', '1', '90')).toBeNull()
    expect(toDate('2', '1', '2026', new Date('2026-01-01T12:00:00Z'))).toBeNull()
  })
  it('turns a 12-hour clock into 24 hours', () => {
    expect([toTime('12', '05', 'AM'), toTime('12', '05', 'PM'), toTime('6', '30', 'AM'), toTime('11', '59', 'PM')]).toEqual(['00:05', '12:05', '06:30', '23:59'])
    expect([toTime('0', '10', 'AM'), toTime('13', '10', 'PM'), toTime('5', '60', 'AM'), toTime('', '1', 'AM')]).toEqual([null, null, null, null])
  })
})

describe('forms', () => {
  it('matches the server rules', () => {
    const ok = { fullName: 'Asha', email: ' Asha@Example.com ', phone: '+91 90000 00000', qualification: '', question: 'When?' }
    expect(contactSchema().parse(ok).email).toBe('asha@example.com')
    expect(contactSchema().safeParse({ ...ok, phone: 'call me' }).success).toBe(false)
    expect(contactSchema().safeParse({ ...ok, question: '  ' }).success).toBe(false)
    expect([password().safeParse('aaaaaaaa').success, password().safeParse('sunrise-26').success]).toEqual([false, true])
  })
})

describe('format', () => {
  it('writes money the Indian way', () => { expect([rupees(149900), rupees(999.5), money(149900, 'INR'), money(1999, 'USD')]).toEqual(['₹1,49,900', '₹999.50', '₹1,499', '$19.99']) })
  it('writes degrees without rounding up a sign', () => { expect(degrees(29.9999)).toBe('29°59′') })
  it('knows the date in India', () => { expect(dateIn('Asia/Kolkata', 0, new Date('2026-12-23T20:00:00Z'))).toBe('2026-12-24') })
  it('drops image names that have no address', () => { expect([imageUrl('career.jpg'), imageUrl('javascript:1'), imageUrl('https://a.b/c.jpg'), imageUrl('/api/v1/media/1')]).toEqual([null, null, 'https://a.b/c.jpg', 'http://localhost:8080/api/v1/media/1']) })
})

describe('articles', () => {
  it('reads the editor’s HTML', () => {
    expect(parseHtml('<h2>A &amp; B</h2><p>One <strong>two</strong> <a href="/kundli">three</a></p><ol><li><p>x</p></li><li>y</li></ol><blockquote><p>q</p></blockquote>')).toEqual([
      { kind: 'h2', runs: [{ text: 'A & B' }] }, { kind: 'p', runs: [{ text: 'One ' }, { text: 'two', bold: true }, { text: ' ' }, { text: 'three', link: '/kundli' }] },
      { kind: 'item', mark: '1.', runs: [{ text: 'x' }] }, { kind: 'item', mark: '2.', runs: [{ text: 'y' }] }, { kind: 'quote', runs: [{ text: 'q' }] }])
  })
  it('never shows scripts and survives broken markup', () => {
    expect(JSON.stringify(parseHtml('<script>alert(1)</script><p>ok<style>p{}</style>'))).toBe('[{"kind":"p","runs":[{"text":"ok"}]}]')
    expect(() => parseHtml('<p <b>a < b &#99999999; </i></ul>')).not.toThrow()
  })
  it('reads AI Markdown', () => { expect(parseMarkdown('## Work\n- **Tenth** house').map((b) => b.kind)).toEqual(['h3', 'item']) })
  it('escapes names in PDFs', () => { expect(escape('<img onerror=1>"')).toBe('&lt;img onerror=1&gt;&quot;') })
})
