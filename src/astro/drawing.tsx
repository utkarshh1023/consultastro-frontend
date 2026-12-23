import { memo } from 'react'
import { View } from 'react-native'
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text } from 'react-native-svg'
import { degrees } from '@/lib/format'
import type { Lang } from '@/lib/settings'
import type { ChartStyle, Service } from '@/lib/types'
import { fonts, useTheme } from '@/ui/theme'
import { NAKSHATRAS, PLANETS, SIGNS, nameOf } from './jyotish'

/** Per house: polygon, centre for planets, place for the sign number. 400 x 400 grid, same geometry as the website. */
export const NORTH: [string, number, number, number, number][] = [
  ['200,0 300,100 200,200 100,100', 200, 88, 200, 176], ['0,0 200,0 100,100', 100, 34, 100, 82], ['0,0 100,100 0,200', 34, 100, 82, 104], ['100,100 200,200 100,300 0,200', 88, 200, 178, 204],
  ['0,200 100,300 0,400', 34, 300, 82, 304], ['100,300 200,400 0,400', 100, 372, 100, 324], ['200,200 300,300 200,400 100,300', 200, 318, 200, 232], ['300,300 400,400 200,400', 300, 372, 300, 324],
  ['400,200 400,400 300,300', 366, 300, 318, 304], ['300,100 400,200 300,300 200,200', 312, 200, 222, 204], ['400,0 400,200 300,100', 366, 100, 318, 104], ['200,0 400,0 300,100', 300, 34, 300, 82],
]
const SOUTH = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]]
const K = 400 / 3
const EAST: [string, number, number][] = [
  [`${K},0 ${2 * K},0 ${2 * K},${K} ${K},${K}`, 200, 60], [`0,0 ${K},0 ${K},${K}`, 88, 40], [`0,0 ${K},${K} 0,${K}`, 42, 96], [`0,${K} ${K},${K} ${K},${2 * K} 0,${2 * K}`, 66, 196],
  [`0,${2 * K} ${K},${2 * K} 0,400`, 42, 302], [`${K},${2 * K} ${K},400 0,400`, 94, 376], [`${K},${2 * K} ${2 * K},${2 * K} ${2 * K},400 ${K},400`, 200, 330], [`${2 * K},${2 * K} 400,400 ${2 * K},400`, 306, 376],
  [`${2 * K},${2 * K} 400,${2 * K} 400,400`, 358, 302], [`${2 * K},${K} 400,${K} 400,${2 * K} ${2 * K},${2 * K}`, 333, 196], [`400,0 400,${K} ${2 * K},${K}`, 358, 96], [`${2 * K},0 400,0 ${2 * K},${K}`, 310, 40],
]

export type Drawn = { name: string; sign: number; degree?: number; nakshatra?: number; pada?: number; retrograde?: boolean }
export type Cell = { poly: string; x: number; y: number; nx: number; ny: number; sign: number; house: number }

/** North keeps the houses still and writes sign numbers in them; South and East keep the signs still and mark the Lagna. */
export function cells(style: ChartStyle, lagna: number): Cell[] {
  if (style === 'north') return NORTH.map(([poly, x, y, nx, ny], h) => ({ poly, x, y, nx, ny, sign: (lagna + h) % 12, house: h + 1 }))
  const base: [string, number, number][] = style === 'south' ? SOUTH.map(([c, r]) => [`${c * 100},${r * 100} ${c * 100 + 100},${r * 100} ${c * 100 + 100},${r * 100 + 100} ${c * 100},${r * 100 + 100}`, c * 100 + 50, r * 100 + 52]) : EAST
  return base.map(([poly, x, y], sign) => ({ poly, x, y, nx: x, ny: y - (style === 'south' ? 34 : 24), sign, house: ((sign - lagna + 12) % 12) + 1 }))
}

export const describe = (p: Drawn, lang: Lang) => [nameOf(PLANETS[p.name], lang), `${nameOf(SIGNS[p.sign], lang)}${p.degree != null ? ` ${degrees(p.degree)}` : ''}`, ...(p.nakshatra != null ? [`${nameOf(NAKSHATRAS[p.nakshatra], lang)} ${p.pada ?? ''}`.trim()] : [])].join(', ')

type Props = { style?: ChartStyle; lagna: number; planets: Drawn[]; lang: Lang; title: string; size: number; selected?: string | null; onSelect?: (name: string) => void }
export const KundliChart = memo(function KundliChart({ style = 'north', lagna, planets, lang, title, size, selected, onSelect }: Props) {
  const c = useTheme()
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${title}. ${planets.map((p) => describe(p, lang)).join('. ')}`}>
      <Svg width={size} height={size} viewBox="-2 -2 404 404">
        <Rect width={400} height={400} fill={c.chartBg} />
        {cells(style, lagna).map((cell) => {
          const here = planets.filter((p) => p.sign === cell.sign), wide = here.length > 4 ? 3 : 2, font = here.length > 4 ? 14 : 17
          const rows: Drawn[][] = []
          for (let i = 0; i < here.length; i += wide) rows.push(here.slice(i, i + wide))
          return (
            <G key={cell.sign}>
              <Polygon points={cell.poly} fill={cell.house === 1 ? c.chartLagna : 'transparent'} stroke={c.isDark ? '#d6b36a' : '#a8701c'} strokeWidth={1.4} strokeLinejoin="round" />
              <Text x={cell.nx} y={cell.ny} textAnchor="middle" fontFamily={fonts.body} fontSize={style === 'north' ? 14 : 11} fill={c.haze}>{style === 'north' ? cell.sign + 1 : nameOf(SIGNS[cell.sign], lang) + (cell.house === 1 ? (lang === 'hi' ? ' (ल)' : ' (Asc)') : '')}</Text>
              {rows.map((row, r) => row.map((p, i) => {
                const x = cell.x + (i - (row.length - 1) / 2) * (font * 1.75), y = cell.y + (r - (rows.length - 1) / 2) * (font + 3) + 5, g = PLANETS[p.name], on = selected === p.name
                const retro = p.retrograde && p.name !== 'Rahu' && p.name !== 'Ketu'
                return (
                  <G key={p.name} onPress={onSelect && (() => onSelect(p.name))}>
                    {on && <Circle cx={x} cy={y - font * 0.36} r={font * 0.95} fill={c.violet} />}
                    <Text x={x} y={y} textAnchor="middle" fontFamily={fonts.strong} fontSize={font} fill={on ? '#fff' : c.isDark ? g.color : g.light}>{lang === 'hi' ? g.shortHi : g.short}</Text>
                    {retro && <Text x={x + font * 0.82} y={y - font * 0.45} textAnchor="middle" fontFamily={fonts.strong} fontSize={font * 0.6} fill={on ? '#fff' : c.haze}>{lang === 'hi' ? 'व' : 'R'}</Text>}
                  </G>
                )
              }))}
            </G>
          )
        })}
        <Rect width={400} height={400} fill="none" stroke={c.isDark ? '#d6b36a' : '#a8701c'} strokeWidth={2.5} />
      </Svg>
    </View>
  )
})

/** Moves labels that would touch apart along the ring, keeping their order. */
export function spread(list: { name: string; longitude: number }[], gap: number) {
  const out = [...list].sort((a, b) => a.longitude - b.longitude).map((p) => ({ ...p, at: p.longitude }))
  for (let pass = 0; pass < 60; pass++) for (let i = 0; i < out.length; i++) {
    const a = out[i], b = out[(i + 1) % out.length], d = (b.at - a.at + 720) % 360
    if (out.length > 1 && (d < gap || d > 360 - gap / 2)) { const move = (gap - (d > 180 ? d - 360 : d)) / 2 + 0.01; a.at -= move; b.at += move }
  }
  return out
}

const point = (deg: number, r: number) => { const a = ((180 - deg) * Math.PI) / 180; return [200 + Math.cos(a) * r, 200 + Math.sin(a) * r] as const }

/** The sky of this minute: twelve signs, with every graha at the longitude the engine calculated. Aries begins on the left. */
export const SkyWheel = memo(function SkyWheel({ planets, size, lang, label }: { planets: { name: string; longitude: number }[]; size: number; lang: Lang; label: string }) {
  const c = useTheme(), rim = c.isDark ? '#d6b36a' : '#a8701c'
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      <Svg width={size} height={size} viewBox="0 0 400 400">
        <Circle cx={200} cy={200} r={194} fill="none" stroke={rim} strokeWidth={1.4} />
        <Circle cx={200} cy={200} r={160} fill="none" stroke={rim} strokeWidth={0.8} />
        <Circle cx={200} cy={200} r={92} fill={c.night} fillOpacity={0.55} stroke={rim} strokeOpacity={0.5} strokeWidth={0.8} />
        {Array.from({ length: 108 }, (_, i) => { const [x1, y1] = point(i * (10 / 3), 160), [x2, y2] = point(i * (10 / 3), i % 4 ? 157 : 153); return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={rim} strokeOpacity={i % 4 ? 0.45 : 0.9} strokeWidth={0.8} /> })}
        {SIGNS.map((s, i) => {
          const [x1, y1] = point(i * 30, 160), [x2, y2] = point(i * 30, 194), [x, y] = point(i * 30 + 15, 177)
          const at = 180 - (i * 30 + 15), turn = Math.sin((at * Math.PI) / 180) > 0 ? at - 90 : at + 90 // follows the ring, never upside down
          return <G key={s.en}><Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={rim} strokeWidth={0.8} /><Text x={x} y={y + 5} transform={`rotate(${turn} ${x} ${y})`} textAnchor="middle" fontFamily={lang === 'hi' ? fonts.displayHi : fonts.display} fontSize={14} fill={c.text}>{lang === 'hi' ? s.hi : s.sa}</Text></G>
        })}
        {spread(planets, 17).map((p) => {
          const [dx, dy] = point(p.longitude, 153), [x, y] = point(p.at, 124), g = PLANETS[p.name], ink = c.isDark ? g.color : g.light
          return <G key={p.name}><Line x1={dx} y1={dy} x2={x + (dx - x) * 0.42} y2={y + (dy - y) * 0.42} stroke={ink} strokeOpacity={0.6} strokeWidth={0.8} /><Circle cx={dx} cy={dy} r={3.4} fill={ink} /><Circle cx={x} cy={y} r={15} fill={c.isDark ? '#151b38' : '#fff'} stroke={ink} strokeWidth={1.2} /><Text x={x} y={y + 5} textAnchor="middle" fontFamily={fonts.strong} fontSize={13.5} fill={ink}>{lang === 'hi' ? g.shortHi : g.short}</Text></G>
        })}
      </Svg>
    </View>
  )
})

/** The Moon's real phase. `apart` is its distance from the Sun in degrees. */
export function MoonFace({ apart, size, cx = 0, cy = 0 }: { apart: number; size: number; cx?: number; cy?: number }) {
  const r = size / 2, k = Math.cos((apart * Math.PI) / 180), waxing = apart < 180
  const lit = `M${cx} ${cy - r}A${r} ${r} 0 0 ${waxing ? 1 : 0} ${cx} ${cy + r}A${Math.abs(k) * r} ${r} 0 0 ${(k > 0) === waxing ? 0 : 1} ${cx} ${cy - r}Z`
  return <Svg width={size + 4} height={size + 4} viewBox={`${cx - r - 2} ${cy - r - 2} ${size + 4} ${size + 4}`}><Circle cx={cx} cy={cy} r={r} fill="#2a2f52" stroke="#6b719b" strokeWidth={0.8} /><Path d={lit} fill="#f2ead2" /></Svg>
}

const RULES: [RegExp, number[]][] = [[/marriage|relation|love|match/i, [7]], [/business|financ|money|wealth/i, [2, 11]], [/health|wellbeing/i, [6]], [/educat|stud|exam/i, [4, 5]], [/foreign|abroad|visa/i, [9, 12]], [/career|job|work/i, [10]], [/child/i, [5]], [/home|family|property/i, [4]]]
export const housesFor = (s: Pick<Service, 'title' | 'category'>) => (RULES.find(([r]) => r.test(s.title)) ?? RULES.find(([r]) => r.test(s.category)) ?? [null, [1]])[1]

/** The chart with the house a consultation is about filled in: the 10th for career, the 7th for marriage. */
export const HouseMark = ({ houses, size, color }: { houses: number[]; size: number; color: string }) => (
  <Svg width={size} height={size} viewBox="-4 -4 408 408">{NORTH.map(([p], i) => <Polygon key={p} points={p} fill={color} fillOpacity={houses.includes(i + 1) ? 0.85 : 0} stroke={color} strokeOpacity={0.75} strokeWidth={5} strokeLinejoin="round" />)}</Svg>
)
