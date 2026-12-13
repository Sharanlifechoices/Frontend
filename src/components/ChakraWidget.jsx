import { useEffect, useRef } from 'react'

// The Chakra Reading widget (Sharan, 2026-12-13): the seven chakras on the spine, Ida and Pingala rising and
// crossing at each chakra (the Kundalini of Tantra), a Sri Yantra turning slowly behind them, and the 22 major
// arcana tarot cards circling the body on a tilted ring. Drawn in SVG; still when the visitor prefers reduced
// motion. Only used on the Chakra Reading page.
const CHAKRAS = [
  { name: 'Muladhara', color: '#ff3b3b', petals: 4 },
  { name: 'Svadhisthana', color: '#ff8a1f', petals: 6 },
  { name: 'Manipura', color: '#ffd21f', petals: 10 },
  { name: 'Anahata', color: '#2fe08a', petals: 12 },
  { name: 'Vishuddha', color: '#3ea8ff', petals: 16 },
  { name: 'Ajna', color: '#6c5bff', petals: 2 },
  { name: 'Sahasrara', color: '#c58bff', petals: 20 },
]
const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI']
const CX = 200
const TOP = 92
const BOTTOM = 470
const cy = (i) => BOTTOM - (i * (BOTTOM - TOP)) / 6
const RING = { cx: 200, cy: 300, rx: 182, ry: 44, turn: 60 }

// Sri Yantra-like figure: four upward and five downward triangles, a lotus ring and the square gate.
function yantraPaths() {
  const tri = (up, w, y0, h) => up
    ? `M${200 - w} ${y0 + h}L200 ${y0}L${200 + w} ${y0 + h}Z`
    : `M${200 - w} ${y0}L200 ${y0 + h}L${200 + w} ${y0}Z`
  return [
    tri(true, 128, 178, 200), tri(true, 96, 222, 150), tri(true, 70, 252, 108), tri(true, 44, 282, 66),
    tri(false, 132, 196, 210), tri(false, 104, 214, 168), tri(false, 80, 236, 126), tri(false, 56, 262, 86), tri(false, 30, 286, 46),
  ]
}

function kundaliniPath(sign) {
  // a curve that leaves the root, crosses the spine at every chakra and meets at the third eye
  let d = `M${CX} ${cy(0)}`
  for (let i = 0; i < 5; i++) {
    const y1 = cy(i), y2 = cy(i + 1), side = (i % 2 ? -1 : 1) * sign
    d += ` C${CX + side * 46} ${y1 - 12} ${CX + side * 46} ${y2 + 12} ${CX} ${y2}`
  }
  return d
}

export default function ChakraWidget() {
  const svg = useRef(null)

  useEffect(() => {
    const root = svg.current
    if (!root) return
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const back = root.querySelector('[data-back]')
    const front = root.querySelector('[data-front]')
    const cards = [...root.querySelectorAll('[data-card]')]
    const yantra = root.querySelector('[data-yantra]')
    const petals = [...root.querySelectorAll('[data-petals]')]
    const orbs = [...root.querySelectorAll('[data-orb]')]
    const t0 = performance.now()
    let raf = 0

    const frame = (now) => {
      const sec = still ? 0 : (now - t0) / 1000
      yantra?.setAttribute('transform', `rotate(${(sec * 4) % 360} 200 300)`)
      petals.forEach((p, i) => p.setAttribute('transform', `rotate(${((i % 2 ? -1 : 1) * sec * 12) % 360} ${CX} ${cy(i)})`))
      orbs.forEach((o, i) => o.setAttribute('r', (11 + 1.6 * Math.sin(sec * 1.6 + i * 0.7)).toFixed(2)))
      cards.forEach((c, i) => {
        const a = ((i * 360) / cards.length + (sec * 360) / RING.turn) * (Math.PI / 180)
        const x = RING.cx + RING.rx * Math.sin(a)
        const y = RING.cy - RING.ry * Math.cos(a)
        const z = -Math.cos(a) // -1 far, 1 near
        const s = 0.7 + 0.45 * (z + 1) / 2
        c.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(3)})`)
        c.setAttribute('opacity', (0.45 + 0.55 * (z + 1) / 2).toFixed(2))
        const want = z > 0 ? front : back
        if (c.parentNode !== want) want.appendChild(c)
      })
      if (!still) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <svg ref={svg} className="cw-svg" viewBox="0 30 400 520" role="img" aria-label="The seven chakras with Kundalini rising, a turning Sri Yantra and the 22 major arcana tarot cards circling">
      <defs>
        <filter id="cwGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {CHAKRAS.map((c, i) => (
          <radialGradient key={c.name} id={`cwOrb${i}`}>
            <stop offset="0%" stopColor="#fff" />
            <stop offset="45%" stopColor={c.color} />
            <stop offset="100%" stopColor={c.color} stopOpacity="0.15" />
          </radialGradient>
        ))}
        <linearGradient id="cwCard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a1a5e" />
          <stop offset="100%" stopColor="#120a2e" />
        </linearGradient>
      </defs>

      {/* Sri Yantra, slowly turning (Tantra) */}
      <g data-yantra opacity="0.34" fill="none" stroke="#e8c46a" strokeWidth="1">
        <rect x="52" y="152" width="296" height="296" />
        <circle cx="200" cy="300" r="138" />
        <circle cx="200" cy="300" r="124" strokeDasharray="2 5" />
        {yantraPaths().map((d) => <path key={d} d={d} />)}
        <circle cx="200" cy="300" r="3" fill="#e8c46a" />
      </g>

      {/* cards behind the body */}
      <g data-back />

      {/* the spine and Kundalini: Ida (moon, cool) and Pingala (sun, warm) */}
      <line x1={CX} y1={cy(0) + 18} x2={CX} y2={cy(6) - 18} stroke="rgba(255,255,255,.18)" strokeWidth="1.5" />
      <path d={kundaliniPath(1)} fill="none" stroke="#7fd3ff" strokeWidth="1.6" strokeDasharray="6 7" className="cw-flow" opacity=".8" />
      <path d={kundaliniPath(-1)} fill="none" stroke="#ffb36b" strokeWidth="1.6" strokeDasharray="6 7" className="cw-flow" opacity=".8" />

      {CHAKRAS.map((c, i) => (
        <g key={c.name} filter="url(#cwGlow)">
          <g data-petals>
            {Array.from({ length: c.petals }, (_, k) => (
              <ellipse key={k} cx={CX} cy={cy(i) - 19} rx="4" ry="9" fill={c.color} opacity=".55"
                transform={`rotate(${(k * 360) / c.petals} ${CX} ${cy(i)})`} />
            ))}
          </g>
          <circle data-orb cx={CX} cy={cy(i)} r="11" fill={`url(#cwOrb${i})`} />
          <title>{c.name}</title>
        </g>
      ))}

      {/* cards in front of the body; all 22 start here and move between front and back as they turn */}
      <g data-front>
        {ROMAN.map((r) => (
          <g data-card key={r}>
            <rect x="-11" y="-17" width="22" height="34" rx="3" fill="url(#cwCard)" stroke="#e8c46a" strokeWidth="1" />
            <rect x="-8" y="-14" width="16" height="28" rx="2" fill="none" stroke="rgba(232,196,106,.45)" strokeWidth=".6" />
            <text y="-6" textAnchor="middle" fontSize="6" fill="#ffd678" fontFamily="Marcellus, serif">{r}</text>
            <path d="M0 2l2 4.5 4.8.4-3.6 3.2 1.1 4.7L0 12.3l-4.3 2.5 1.1-4.7-3.6-3.2 4.8-.4z" fill="#ffd678" transform="scale(.7) translate(0 2)" />
          </g>
        ))}
      </g>
    </svg>
  )
}
