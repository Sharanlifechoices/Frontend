import { useEffect, useRef, useState } from 'react'

// Two charts for the pastel dashboards: lines over time and a ring (donut). Plain SVG, no chart library.
// Colours are the class names of Insights.css (ins-c1 ...). Every point can be read by hovering or by keyboard,
// and the same figures are in a small table underneath.
const n = (v) => (v ?? 0).toLocaleString('en-GB')
const niceTop = (m) => {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, m)))
  return Math.max(4, Math.ceil([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((k) => k * p >= m) * p))
}

function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const seen = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)))
    seen.observe(ref.current)
    return () => seen.disconnect()
  }, [])
  return [ref, width]
}

export function ChartTable({ head, rows }) {
  return (
    <details className="ins-more">
      <summary>See it as a table</summary>
      <div className="ad-table-wrap">
        <table className="ad-table">
          <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={r[0] + i}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </details>
  )
}

// labels: ['1 Dec', ...]; series: [{ label, cls, values: [] }]
export function LineChart({ labels, series, height = 260, aria }) {
  const [ref, width] = useWidth()
  const [at, setAt] = useState(null)
  const left = 36
  const right = 16
  const bottom = height - 28
  const top = niceTop(Math.max(0, ...series.flatMap((s) => s.values)))
  const x = (i) => (labels.length < 2 ? (left + width - right) / 2 : left + 12 + ((width - right - left - 12) * i) / (labels.length - 1))
  const y = (v) => 10 + (bottom - 10) * (1 - v / top)
  const steps = [4, 5, 3, 2].find((k) => top % k === 0) || 1
  const every = Math.ceil(labels.length / Math.max(2, Math.floor((width - left) / 70)))
  const last = labels.length - 1
  const slot = labels.length ? (width - left) / labels.length : 0

  return (
    <div className="ins-line" ref={ref} onPointerLeave={() => setAt(null)}>
      {width > 0 && labels.length > 0 && (
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="group" aria-label={aria}>
          {Array.from({ length: steps + 1 }, (_, i) => (
            <g key={i}>
              <line className="ins-gridline" x1={left} x2={width} y1={y((top * i) / steps)} y2={y((top * i) / steps)} />
              <text x={left - 8} y={y((top * i) / steps) + 4} textAnchor="end">{n((top * i) / steps)}</text>
            </g>
          ))}
          {labels.map((l, i) => (last - i) % every === 0 && <text key={l + i} x={x(i)} y={height - 6} textAnchor={i === last && last > 0 ? 'end' : 'middle'} dx={i === last && last > 0 ? 14 : 0}>{l}</text>)}
          {at !== null && <line className="ins-cross" x1={x(at)} x2={x(at)} y1={10} y2={bottom} />}
          {series.map((s) => {
            const path = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')
            return (
              <g key={s.label} className={`ins-ink ${s.cls}`}>
                <path className="ins-stroke" d={path} />
                <circle cx={x(at ?? last)} cy={y(s.values[at ?? last])} r="5" />
              </g>
            )
          })}
          {labels.map((l, i) => (
            <rect key={l + i} className="ins-hit" x={x(i) - slot / 2} y="0" width={slot} height={bottom} tabIndex={0} role="img"
              aria-label={`${l}: ${series.map((s) => `${s.label} ${n(s.values[i])}`).join(', ')}`}
              onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} />
          ))}
        </svg>
      )}
      {at !== null && labels[at] && (
        <div className="ins-tip" style={x(at) > width / 2 ? { right: width - x(at) + 12 } : { left: x(at) + 12 }}>
          <strong>{labels[at]}</strong>
          {series.map((s) => <span key={s.label}><i className={s.cls} />{s.label} {n(s.values[at])}</span>)}
        </div>
      )}
    </div>
  )
}

// rows: [{ label, value, cls }], largest first
export function Ring({ rows, unit }) {
  const [on, setOn] = useState(null)
  const parts = rows.filter((r) => r.value > 0)
  const total = parts.reduce((a, r) => a + r.value, 0)
  const size = 2 * Math.PI * 70
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((a, r) => a + r.value, 0))
  const gap = parts.length > 1 ? 3 : 0
  const shown = on === null ? null : parts[on]
  return (
    <div className="ins-ring">
      <svg viewBox="0 0 200 200" role="img" aria-label={parts.map((r) => `${r.label} ${r.value}`).join(', ')}>
        <g transform="rotate(-90 100 100)">
          {parts.map((r, i) => {
            const len = (r.value / total) * size
            return (
              <circle key={r.label} className={`ins-arc ${r.cls} ${on !== null && on !== i ? 'is-dim' : ''}`} cx="100" cy="100" r="70"
                strokeDasharray={`${Math.max(1, len - gap)} ${size}`} strokeDashoffset={-(starts[i] / total) * size}
                onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)} />
            )
          })}
        </g>
        <text className="ins-ring-total" x="100" y="106" textAnchor="middle">{n(shown ? shown.value : total)}</text>
        <text x="100" y="125" textAnchor="middle">{shown ? `${Math.round((shown.value / total) * 100)}%` : unit}</text>
      </svg>
      <ul>
        {parts.map((r, i) => (
          <li key={r.label} className={on === i ? 'is-on' : ''} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(null)}>
            <i className={r.cls} /><span>{r.label}</span><strong>{n(r.value)}</strong><em>{Math.round((r.value / total) * 100)}%</em>
          </li>
        ))}
      </ul>
    </div>
  )
}
