import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../i18n'
import './FlatEarthCosmos.css'

// Spinning cosmos art (Sharan's pick, 2026-12-10, look "B"): a flat earth seen
// from the side, with an ice ring and a glass dome, the 9 NumberSaySo planets
// (one per number, tap one to open that number's book) circling above it and
// the 12 zodiac signs turning the other way. Pure SVG, moved by one
// requestAnimationFrame loop that only runs while the art is on screen and
// stops for visitors who ask for reduced motion. Pauses while hovered so a
// planet is easy to click.

const PLANETS = [
  { n: 1, name: 'Sun', c1: '#fff3b0', c2: '#ff9f1c', r: 20 },
  { n: 2, name: 'Moon', c1: '#ffffff', c2: '#b8c4d6', r: 15 },
  { n: 3, name: 'Jupiter', c1: '#ffe0a3', c2: '#d98e04', r: 18 },
  { n: 4, name: 'Rahu', c1: '#8a7bd1', c2: '#2b1d5c', r: 14 },
  { n: 5, name: 'Mercury', c1: '#b7f5c4', c2: '#2a9d8f', r: 13 },
  { n: 6, name: 'Venus', c1: '#ffe3f1', c2: '#ec4899', r: 16 },
  { n: 7, name: 'Ketu', c1: '#c9b3ff', c2: '#5b2a86', r: 14 },
  { n: 8, name: 'Saturn', c1: '#d9d4c7', c2: '#4a5568', r: 17, ring: true },
  { n: 9, name: 'Mars', c1: '#ffb199', c2: '#d62828', r: 15 },
]

const ZODIAC = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
// ︎ asks for the plain text glyph, not an emoji
const GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'].map((g) => g + '︎')

const W = 800
const H = 540
const CX = 400
const CY = 300
const TILT = 0.36 // squash: the disc seen from the side
const D = 210 // earth radius
const PR = 262 // planet orbit
const LIFT = -70 // planets float above the disc
const ZR = 362 // zodiac ring
const ZL = 34

// simple land shapes on the map: [angle, distance from centre, size]
const LAND = [[0.15, 0.35, 40], [1.4, 0.55, 48], [2.6, 0.45, 36], [3.7, 0.6, 44], [4.9, 0.4, 34], [5.7, 0.65, 30]]

// a fixed star field, the same on every visit
const STARS = (() => {
  let seed = 11
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  return Array.from({ length: 110 }, () => ({
    x: rnd() * W, y: rnd() * H, r: rnd() * 1.4 + 0.3, o: rnd() * 0.6 + 0.2, d: 2 + rnd() * 4, delay: rnd() * 4,
  }))
})()

const onDisc = (a, k) => [CX + Math.cos(a) * D * k, CY + Math.sin(a) * D * k * TILT]

export default function FlatEarthCosmos() {
  const svgRef = useRef(null)
  const planetRefs = useRef([])
  const zodiacRefs = useRef([])
  const landRefs = useRef([])
  const meridianRefs = useRef([])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return undefined

    let clock = 0 // our own time, so a pause does not make things jump
    let last = null
    let raf = 0
    let visible = true
    let hovered = false

    const draw = (time) => {
      const pa = time * 0.00012
      const za = -time * 0.00005
      const da = time * 0.00003
      planetRefs.current.forEach((g, i) => {
        if (!g) return
        const a = (i / 9) * Math.PI * 2 + pa
        const s = Math.sin(a)
        const x = CX + Math.cos(a) * PR
        const y = CY + LIFT + s * PR * TILT
        const sc = 0.78 + (0.32 * (s + 1)) / 2
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`)
      })
      zodiacRefs.current.forEach((g, i) => {
        if (!g) return
        const a = (i / 12) * Math.PI * 2 + za
        const s = Math.sin(a)
        const x = CX + Math.cos(a) * ZR
        const y = CY + ZL + s * ZR * TILT
        const sc = 0.75 + (0.3 * (s + 1)) / 2
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})`)
        g.setAttribute('opacity', (0.55 + (0.45 * (s + 1)) / 2).toFixed(2))
      })
      landRefs.current.forEach((e, i) => {
        if (!e) return
        const [x, y] = onDisc(LAND[i][0] + da, LAND[i][1])
        e.setAttribute('cx', x.toFixed(1))
        e.setAttribute('cy', y.toFixed(1))
      })
      meridianRefs.current.forEach((e, i) => {
        if (!e) return
        const [x, y] = onDisc((i / 12) * Math.PI * 2 + da, 0.88)
        e.setAttribute('x2', x.toFixed(1))
        e.setAttribute('y2', y.toFixed(1))
      })
    }

    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    draw(0)
    if (still) return undefined

    const tick = (now) => {
      if (last != null && !hovered) clock += Math.min(now - last, 100)
      last = now
      draw(clock)
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    const start = () => { if (!raf) { last = null; raf = requestAnimationFrame(tick) } }

    let io = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible) start()
      })
      io.observe(svg)
    }
    const enter = () => { hovered = true }
    const leave = () => { hovered = false }
    svg.addEventListener('pointerenter', enter)
    svg.addEventListener('pointerleave', leave)
    start()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      io?.disconnect()
      svg.removeEventListener('pointerenter', enter)
      svg.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <svg ref={svgRef} className="fe-cosmos" viewBox={`0 90 ${W} 420`} role="group" aria-label={t('The 9 planets of the numbers 1 to 9 circling over a flat earth, with the 12 zodiac signs around them')}>
      <defs>
        <radialGradient id="feBg" cx="50%" cy="60%" r="70%">
          <stop offset="0%" stopColor="#0b2a4a" />
          <stop offset="100%" stopColor="#050510" />
        </radialGradient>
        <radialGradient id="feDisc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3fa7d6" />
          <stop offset="80%" stopColor="#14507a" />
          <stop offset="100%" stopColor="#0b2f4a" />
        </radialGradient>
        <radialGradient id="feHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#7fd3ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        {PLANETS.map((p) => (
          <radialGradient key={p.n} id={`feP${p.n}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={p.c1} />
            <stop offset="100%" stopColor={p.c2} />
          </radialGradient>
        ))}
      </defs>

      <rect width={W} height={H} fill="url(#feBg)" />
      <g aria-hidden="true">
        {STARS.map((s, i) => (
          <circle key={i} className="fe-star" cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o}
            style={{ animationDuration: `${s.d}s`, animationDelay: `${s.delay}s` }} />
        ))}
      </g>

      {/* orbit lines */}
      <g aria-hidden="true">
        <ellipse cx={CX} cy={CY + ZL} rx={ZR} ry={ZR * TILT} fill="none" stroke="#d4a853" strokeWidth="1" opacity="0.35" strokeDasharray="3 8" />
        <ellipse cx={CX} cy={CY + LIFT} rx={PR} ry={PR * TILT} fill="none" stroke="#fff" strokeWidth="1" opacity="0.18" />
      </g>

      {/* zodiac signs */}
      <g aria-hidden="true">
        {ZODIAC.map((name, i) => (
          <g key={name} ref={(e) => { zodiacRefs.current[i] = e }}>
            <circle r="17" fill="rgba(10,10,31,0.75)" stroke="#d4a853" strokeWidth="1" />
            <text className="fe-glyph" textAnchor="middle" y="6" fontSize="18" fill="#f0cc73">{GLYPH[i]}</text>
            <text textAnchor="middle" y="32" fontSize="10" fill="#b0adc8" letterSpacing="0.5">{t(name)}</text>
          </g>
        ))}
      </g>

      {/* the flat earth */}
      <g aria-hidden="true">
        <ellipse cx={CX} cy={CY + 18} rx={D * 1.25} ry={D * TILT * 1.5} fill="url(#feHalo)" />
        <ellipse cx={CX} cy={CY + 10} rx={D} ry={D * TILT} fill="#0a2236" />
        <ellipse cx={CX} cy={CY} rx={D} ry={D * TILT} fill="url(#feDisc)" />
        {[0.3, 0.55, 0.8].map((k) => (
          <ellipse key={k} cx={CX} cy={CY} rx={D * k} ry={D * k * TILT} fill="none" stroke="#bfe8ff" strokeWidth="0.8" opacity="0.35" />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} ref={(e) => { meridianRefs.current[i] = e }} x1={CX} y1={CY} x2={CX} y2={CY} stroke="#bfe8ff" strokeWidth="0.6" opacity="0.3" />
        ))}
        {LAND.map(([, , s], i) => (
          <ellipse key={i} ref={(e) => { landRefs.current[i] = e }} cx={CX} cy={CY} rx={s} ry={s * TILT * 1.1} fill="#3c9a5f" opacity="0.85" />
        ))}
        <ellipse cx={CX} cy={CY} rx={D * 0.97} ry={D * 0.97 * TILT} fill="none" stroke="#f4fbff" strokeWidth="9" opacity="0.9" />
        <path d={`M${CX - D} ${CY} A ${D} ${D * 0.95} 0 0 1 ${CX + D} ${CY}`} fill="rgba(127,211,255,0.06)" stroke="#bfe8ff" strokeWidth="1.2" opacity="0.5" />
      </g>

      {/* the 9 planets, each opens its number's book */}
      {PLANETS.map((p, i) => (
        <Link key={p.n} to={`/books/${p.n}`} className="fe-planet"
          aria-label={t('Number {n}: {planet}', { n: p.n, planet: t(p.name) })}>
          <g ref={(e) => { planetRefs.current[i] = e }}>
            <circle r={p.r * 1.9} fill={p.c2} opacity="0.18" />
            <circle className="fe-orb" r={p.r} fill={`url(#feP${p.n})`} />
            {p.ring && <ellipse rx={p.r * 1.7} ry={p.r * 0.45} fill="none" stroke="#e9e2cf" strokeWidth="2" opacity="0.8" />}
            <text textAnchor="middle" y="5" fontSize="14" fontWeight="700" fill="#120a30">{p.n}</text>
            <text textAnchor="middle" y={p.r + 16} fontSize="12" fill="#f8f7ff">{t(p.name)}</text>
          </g>
        </Link>
      ))}
    </svg>
  )
}
