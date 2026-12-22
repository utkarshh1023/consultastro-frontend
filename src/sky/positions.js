import { Body, Ecliptic, GeoVector, HelioVector, MakeTime, Rotation_EQJ_ECT, RotateVector } from 'astronomy-engine'
import { lahiri } from '../lib/jyotish'

const wrap = (d) => ((d % 360) + 360) % 360

/** Heliocentric ecliptic longitudes: where each planet really is on its orbit at this moment. */
export function orbits(date) {
  return ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn'].map((name) => ({ name, longitude: Ecliptic(HelioVector(Body[name], date)).elon }))
}

/** Sidereal (Lahiri) longitudes of the nine grahas as seen from Earth. */
export function grahas(date) {
  const time = MakeTime(date)
  const rot = Rotation_EQJ_ECT(time)
  const shift = lahiri(date)
  const lon = (body) => { const v = RotateVector(rot, GeoVector(body, time, true)); return Math.atan2(v.y, v.x) * 180 / Math.PI }
  const T = time.tt / 36525
  const node = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T
  return [
    ...['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map((name) => ({ name, longitude: wrap(lon(Body[name]) - shift) })),
    { name: 'Rahu', longitude: wrap(node - shift) }, { name: 'Ketu', longitude: wrap(node + 180 - shift) },
  ]
}
