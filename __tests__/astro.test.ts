import { cells, housesFor, spread } from '@/astro/drawing'
import { panchang } from '@/astro/panchang'

const sky = (Sun: number, Moon: number) => [{ name: 'Sun', longitude: Sun }, { name: 'Moon', longitude: Moon }]

describe('panchang', () => {
  it('names the full and new moon', () => {
    expect(panchang(sky(0, 179)).tithi[0]).toBe('Purnima')
    expect(panchang(sky(0, 359)).tithi[0]).toBe('Amavasya')
    expect(panchang(sky(350, 5)).tithi[0]).toBe('Dwitiya') // across 0 Aries
  })
  it('splits the month into two pakshas', () => {
    expect(panchang(sky(10, 20))).toMatchObject({ waxing: true, tithi: ['Pratipada', 'प्रतिपदा'] })
    expect(panchang(sky(10, 200))).toMatchObject({ waxing: false, tithi: ['Pratipada', 'प्रतिपदा'] })
  })
  it('follows the order of the sixty karanas', () => {
    const at = (half: number) => panchang(sky(0, half * 6 + 1)).karana[0]
    expect([at(0), at(1), at(7), at(8), at(56), at(57), at(58), at(59)]).toEqual(['Kimstughna', 'Bava', 'Vishti', 'Bava', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga'])
  })
  it('has a name for every position', () => {
    for (let s = 0; s < 360; s += 37) for (let m = 0; m < 360; m += 3.3) { const p = panchang(sky(s, m)); expect(p.tithi && p.yoga && p.karana && p.nakshatra >= 0 && p.nakshatra < 27 && p.pada >= 1 && p.pada <= 4).toBeTruthy() }
  })
})

describe('chart drawing', () => {
  it.each(['north', 'south', 'east'] as const)('%s shows every sign once, with the Lagna as house 1', (style) => {
    for (let lagna = 0; lagna < 12; lagna++) { const c = cells(style, lagna); expect(new Set(c.map((x) => x.sign)).size).toBe(12); expect(c.find((x) => x.house === 1)!.sign).toBe(lagna); expect(c.find((x) => x.house === 7)!.sign).toBe((lagna + 6) % 12) }
  })
  it('keeps crowded planets apart without changing where they are', () => {
    const out = spread([{ name: 'Sun', longitude: 359 }, { name: 'Mercury', longitude: 1 }, { name: 'Venus', longitude: 2 }], 17)
    for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) { const d = Math.abs(((out[i].at - out[j].at + 540) % 360) - 180); expect(d).toBeGreaterThan(15) }
    expect(out.map((p) => p.longitude).sort((a, b) => a - b)).toEqual([1, 2, 359])
  })
  it('lights the house of the subject', () => {
    expect(housesFor({ title: 'Marriage Consultation', category: 'Relationships' })).toEqual([7])
    expect(housesFor({ title: 'Something new', category: 'Career' })).toEqual([10])
  })
})
