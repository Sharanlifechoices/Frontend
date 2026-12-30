import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics'
import './SignCircle.css'

// Sign language circle (Sharan, 2026-12-30: "just a small circle with 2 hands doing the finger translations"),
// a test on the English /tarot page. American Sign Language: known words are signed, the rest are fingerspelled.
// It follows English word order, so it is not full ASL: a Deaf signer must check `lines` before it is offered
// as a translation. Each line: [what the visitor reads, what the hands sign].
const loadTools = () => Promise.all([import('@three-ws/sign-language'), import('../lib/signFigure')])

export default function SignCircle({ lines }) {
  const canvas = useRef(null)
  const clock = useRef(0) // seconds into the current line, kept while paused
  const [tools, setTools] = useState(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [index, setIndex] = useState(0)
  const [now, setNow] = useState(null) // { word, letter } being signed

  useEffect(() => {
    let alive = true
    loadTools().then(([sign, figure]) => {
      if (alive) setTools({ sign, figure, signs: sign.signLookup({ dominant: 'Right' }) })
    }).catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (!tools) return
    const { clip, segments } = tools.sign.compileUtterance(lines[index][1], { signs: tools.signs })
    const { poseAt, drawFigure, viewFor } = tools.figure
    let frame
    let last
    let shown = ''
    // Closed, the hands rise into "hello" and stay there; visitors who prefer less motion just see the hello
    const hello = segments[0].start + (segments[0].end - segments[0].start) * 0.55
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const view = { ...viewFor(false) }
    const draw = (stamp) => {
      const step = last === undefined ? 0 : Math.min(0.1, (stamp - last) / 1000)
      last = stamp
      if (playing || !open) clock.current += step
      const time = open ? Math.min(clock.current, clip.duration) : still ? hello : Math.min(clock.current, hello)
      const word = segments.find((s) => time >= s.start && time <= s.end)
      const letter = word?.letters ? word.letters.findLastIndex((l) => time >= l.start) : -1
      const target = viewFor(open && word && !word.signed)
      const ease = step ? Math.min(1, step * 5) : 1
      for (const key of Object.keys(view)) view[key] += (target[key] - view[key]) * ease
      drawFigure(canvas.current, poseAt(clip, time), view)
      const key = `${word?.start}/${letter}`
      if (word && key !== shown) {
        shown = key
        setNow({ word: word.word, signed: word.signed, letter })
      }
      if (open ? !playing : time >= hello) return
      if (open && clock.current >= clip.duration + 0.5) {
        clock.current = 0
        if (index < lines.length - 1) setIndex(index + 1)
        else { setPlaying(false); setIndex(0) }
        return
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [tools, lines, index, playing, open])

  const go = (i) => { clock.current = 0; setNow(null); setIndex(i); setPlaying(true) }
  const start = () => { setOpen(true); go(0); track('sign_language_open', { page: 'tarot' }) }
  const close = () => { setOpen(false); setPlaying(false); setIndex(0); clock.current = 0 }

  if (failed) return null
  return (
    <aside className={`sign-circle${open ? ' is-open' : ''}`} aria-label="American Sign Language">
      <button type="button" className="sc-face" onClick={open ? () => setPlaying(!playing) : start}
        aria-label={!open ? 'Watch this page in American Sign Language' : playing ? 'Pause signing' : 'Play signing'}>
        <canvas ref={canvas} width="520" height="520" aria-hidden="true" />
      </button>
      {!open && <span className="sc-tag" aria-hidden="true">ASL</span>}
      {open && (
        <div className="sc-panel">
          <p className="sc-line">{lines[index][0]}</p>
          <p className="sc-now" aria-hidden="true">
            {now && (now.signed ? <b>{now.word}</b>
              : [...now.word].map((ch, i) => (i === now.letter ? <b key={i}>{ch}</b> : <span key={i}>{ch}</span>)))}
          </p>
          <div className="sc-row">
            <button type="button" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous line">‹</button>
            <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
            <button type="button" disabled={index === lines.length - 1} onClick={() => go(index + 1)} aria-label="Next line">›</button>
            <button type="button" onClick={close}>Close</button>
          </div>
          <p className="sc-note">Test version: ASL signs and fingerspelling in English word order.</p>
        </div>
      )}
    </aside>
  )
}
