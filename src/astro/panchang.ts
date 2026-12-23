import type { Planet } from '@/lib/types'

type Pair = [string, string]
const TITHI: Pair[] = [['Pratipada', 'प्रतिपदा'], ['Dwitiya', 'द्वितीया'], ['Tritiya', 'तृतीया'], ['Chaturthi', 'चतुर्थी'], ['Panchami', 'पंचमी'], ['Shashthi', 'षष्ठी'], ['Saptami', 'सप्तमी'], ['Ashtami', 'अष्टमी'], ['Navami', 'नवमी'], ['Dashami', 'दशमी'], ['Ekadashi', 'एकादशी'], ['Dwadashi', 'द्वादशी'], ['Trayodashi', 'त्रयोदशी'], ['Chaturdashi', 'चतुर्दशी']]
const YOGA: Pair[] = [['Vishkambha', 'विष्कंभ'], ['Priti', 'प्रीति'], ['Ayushman', 'आयुष्मान'], ['Saubhagya', 'सौभाग्य'], ['Shobhana', 'शोभन'], ['Atiganda', 'अतिगंड'], ['Sukarma', 'सुकर्मा'], ['Dhriti', 'धृति'], ['Shula', 'शूल'], ['Ganda', 'गंड'], ['Vriddhi', 'वृद्धि'], ['Dhruva', 'ध्रुव'], ['Vyaghata', 'व्याघात'], ['Harshana', 'हर्षण'], ['Vajra', 'वज्र'], ['Siddhi', 'सिद्धि'], ['Vyatipata', 'व्यतीपात'], ['Variyana', 'वरीयान'], ['Parigha', 'परिघ'], ['Shiva', 'शिव'], ['Siddha', 'सिद्ध'], ['Sadhya', 'साध्य'], ['Shubha', 'शुभ'], ['Shukla', 'शुक्ल'], ['Brahma', 'ब्रह्म'], ['Indra', 'इंद्र'], ['Vaidhriti', 'वैधृति']]
const KARANA: Pair[] = [['Bava', 'बव'], ['Balava', 'बालव'], ['Kaulava', 'कौलव'], ['Taitila', 'तैतिल'], ['Gara', 'गर'], ['Vanija', 'वणिज'], ['Vishti', 'विष्टि']]
const FIXED: Pair[] = [['Shakuni', 'शकुनि'], ['Chatushpada', 'चतुष्पाद'], ['Naga', 'नाग']]
const wrap = (d: number) => ((d % 360) + 360) % 360

/**
 * The limbs of the panchang at one moment, read from the Sun and Moon positions the server's engine calculated.
 * They follow from those two longitudes alone, so nothing here is an estimate of its own.
 */
export function panchang(planets: Pick<Planet, 'name' | 'longitude'>[]) {
  const at = (n: string) => planets.find((p) => p.name === n)!.longitude
  const sun = at('Sun'), moon = at('Moon')
  const apart = wrap(moon - sun), n = Math.floor(apart / 12), waxing = n < 15, half = Math.floor(apart / 6)
  return {
    apart, waxing,
    tithi: n % 15 === 14 ? ((waxing ? ['Purnima', 'पूर्णिमा'] : ['Amavasya', 'अमावस्या']) as Pair) : TITHI[n % 15],
    nakshatra: Math.floor((moon * 27) / 360), pada: Math.floor(((moon * 108) / 360) % 4) + 1,
    yoga: YOGA[Math.floor((wrap(moon + sun) * 27) / 360)],
    karana: half === 0 ? (['Kimstughna', 'किंस्तुघ्न'] as Pair) : half > 56 ? FIXED[half - 57] : KARANA[(half - 1) % 7],
    moonSign: Math.floor(moon / 30), sunSign: Math.floor(sun / 30),
  }
}
