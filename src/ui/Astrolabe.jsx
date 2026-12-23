import { cx } from './kit'

const spot = (deg, r) => [300 + Math.cos((deg * Math.PI) / 180) * r, 300 + Math.sin((deg * Math.PI) / 180) * r]
const Dial = () => <>{[298, 262, 252].map((r) => <circle key={r} cx="300" cy="300" r={r} />)}{Array.from({ length: 108 }, (_, i) => { const [x1, y1] = spot((i * 10) / 3, i % 9 ? 262 : 252), [x2, y2] = spot((i * 10) / 3, i % 9 ? 276 : 298); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} /> })}</>
const KUNDLI = 'M80 80H520V520H80Z M80 80 520 520 M520 80 80 520 M300 80 520 300 300 520 80 300Z'
const Plane = ({ children, time, className, style }) => <div className="ring" style={{ '--t': time, ...style }}><div className={time && 'turn'}><svg viewBox="0 0 600 600" fill="none" stroke="currentColor" strokeWidth="1.500" className={cx('size-full', className)}>{children}</svg></div></div>

/**
 * A slowly swaying instrument in real 3D made only of CSS and small SVGs, for places where a WebGL scene would cost more than it gives.
 * kind: orbits, kundli (nested charts at different depths), pair (two linked rings), stars (nakshatras in layers).
 */
export default function Astrolabe({ className, planet = '#d6b36a', kind = 'orbits' }) {
  return (
    <div className={cx('astrolabe pointer-events-none', className)} aria-hidden="true">
      <div className={cx('relative size-full text-gold', kind === 'kundli' && 'upright')}>
        {kind === 'orbits' && <><Plane time="140s" className="opacity-70"><Dial /></Plane>
          {[['14%', '64s', '#a78bfa', 14, 'rotateX(24deg)'], ['27%', '41s', planet, 26, 'rotateX(-20deg) rotateY(14deg)'], ['39%', '26s', '#7fb2ff', 11, 'rotateY(-24deg)']].map(([inset, t, c, s, tilt]) => <div key={inset} className="ring border border-current/45" style={{ '--in': inset, '--t': t, transform: tilt }}><div className="turn"><span className="absolute top-0 left-1/2 rounded-full" style={{ width: s, height: s, translate: '-50% -50%', background: `radial-gradient(circle at 32% 28%, #fff, ${c} 38%, #0b0d1f 92%)`, boxShadow: `0 0 ${s}px ${c}88` }} /></div></div>)}</>}
        {kind === 'kundli' && [[1, 0, 1], [0.707, 90, 0.8], [0.5, 170, 0.65], [0.354, 240, 0.5]].map(([s, z, o], i) => <Plane key={s} style={{ transform: `translateZ(${z}px) rotate(${i * 45}deg) scale(${s})`, opacity: o }}><path d={KUNDLI} strokeWidth={2 / s} /></Plane>)}
        {kind === 'pair' && <><Plane time="120s" className="opacity-40"><Dial /></Plane>{[['#f3a6c8', -62, 26], ['#7fb2ff', 62, -26]].map(([c, x, r]) => <Plane key={c} style={{ '--in': '20%', transform: `translateX(${x}px) rotateY(${r}deg)`, color: c }}><circle cx="300" cy="300" r="270" strokeWidth="7" /><circle cx="300" cy="300" r="238" strokeOpacity=".5" /></Plane>)}</>}
        {kind === 'stars' && <><Plane time="150s" className="opacity-60"><Dial /></Plane>{[0, 1, 2].map((k) => <Plane key={k} time={`${70 + k * 30}s`} style={{ transform: `translateZ(${k * 80 - 20}px)` }}>{Array.from({ length: 9 }, (_, i) => { const a = spot(i * 40 + k * 13, 130 + ((i * 53 + k * 31) % 90)), b = spot((i + 1) * 40 + k * 13, 130 + (((i + 1) * 53 + k * 31) % 90)); return <g key={i}>{i % 3 < 2 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeOpacity=".5" />}<circle cx={a[0]} cy={a[1]} r={4 + ((i * 7) % 5)} fill={k === 1 ? '#a78bfa' : 'currentColor'} stroke="none" /></g> })}</Plane>)}</>}
      </div>
      {kind === 'orbits' && <span className="absolute top-1/2 left-1/2 size-[11%] rounded-full" style={{ translate: '-50% -50%', background: 'radial-gradient(circle at 42% 38%, #fff3cf, #ffb347 46%, #f0701a 84%, #c2480d)', boxShadow: '0 0 70px 20px rgb(255 160 70 / .42)' }} />}
    </div>
  )
}
