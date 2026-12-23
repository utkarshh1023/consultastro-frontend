/** Articles are written in the site's editor as simple HTML. This turns them into blocks that native text can draw: no web page, no scripts. */
export type Run = { text: string; bold?: boolean; italic?: boolean; link?: string }
export type Block = { kind: 'p' | 'h2' | 'h3' | 'quote'; runs: Run[] } | { kind: 'item'; mark: string; runs: Run[] } | { kind: 'image'; src: string; alt: string } | { kind: 'rule' }

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', deg: '°', copy: '©' }
export const decode = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, e: string) => {
  if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? all
  const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''
})
const attr = (tag: string, name: string) => decode(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag)?.slice(1).find((x) => x !== undefined) ?? '')

export function parseHtml(html: string): Block[] {
  const out: Block[] = [], lists: { ordered: boolean; n: number }[] = []
  let runs: Run[] = [], kind: 'p' | 'h2' | 'h3' | 'quote' | 'item' = 'p', mark = '', bold = 0, italic = 0, link = '', quote = 0
  const flush = () => {
    if (runs.length) { runs[0].text = runs[0].text.trimStart(); runs[runs.length - 1].text = runs[runs.length - 1].text.trimEnd() }
    runs = runs.filter((r) => r.text)
    if (runs.some((r) => r.text.trim())) out.push(kind === 'item' ? { kind, mark, runs } : { kind: kind === 'p' && quote ? 'quote' : kind, runs })
    runs = []
    kind = 'p'
  }
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|iframe|object|svg|template)\b[\s\S]*?<\/\1\s*>/gi, '')
  for (const token of clean.match(/<\/?[a-z][^>]*>|[^<]+|</gi) ?? []) {
    const tag = /^<(\/?)([a-z][a-z0-9]*)/i.exec(token)
    if (!tag) {
      const text = decode(token.replace(/\s+/g, ' '))
      if (text) runs.push({ text, ...(bold > 0 && { bold: true }), ...(italic > 0 && { italic: true }), ...(link && { link }) })
      continue
    }
    const end = tag[1] === '/', name = tag[2].toLowerCase()
    if (name === 'b' || name === 'strong') bold += end ? -1 : 1
    else if (name === 'i' || name === 'em') italic += end ? -1 : 1
    else if (name === 'a') link = end ? '' : attr(token, 'href')
    else if (name === 'br') runs.push({ text: '\n' })
    else if (name === 'hr') { flush(); out.push({ kind: 'rule' }) }
    else if (name === 'img') { flush(); const src = attr(token, 'src'); if (src) out.push({ kind: 'image', src, alt: attr(token, 'alt') }) }
    else if (name === 'ul' || name === 'ol') { flush(); if (end) lists.pop(); else lists.push({ ordered: name === 'ol', n: 0 }) }
    else if (name === 'li') { flush(); if (!end) { const l = lists.at(-1); kind = 'item'; mark = l?.ordered ? `${++l.n}.` : '•' } }
    else if (name === 'blockquote') { flush(); quote += end ? -1 : 1 }
    else if (/^h[1-6]$/.test(name)) { flush(); if (!end) kind = name <= 'h2' ? 'h2' : 'h3' }
    else if (name === 'td' || name === 'th') { if (end) runs.push({ text: '   ' }) }
    else if (name === 'p') { if (kind !== 'item') flush() }
    else if (name === 'div' || name === 'tr' || name === 'section' || name === 'table') flush()
  }
  flush()
  return out
}

/** AI readings come as light Markdown: short headings, bullets and bold words. */
export function parseMarkdown(text: string): Block[] {
  const inline = (s: string): Run[] => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((p) => (p.startsWith('**') && p.length > 4 ? { text: p.slice(2, -2), bold: true } : { text: p }))
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l): Block => {
    if (/^#{1,6} /.test(l)) return { kind: 'h3', runs: [{ text: l.replace(/^#+ /, '').replaceAll('**', '') }] }
    if (/^-{3,}$/.test(l)) return { kind: 'rule' }
    const item = /^([-*•]|\d+\.) (.*)/.exec(l)
    return item ? { kind: 'item', mark: /\d/.test(item[1]) ? item[1] : '•', runs: inline(item[2]) } : { kind: 'p', runs: inline(l) }
  })
}
