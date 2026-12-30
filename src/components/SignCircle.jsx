import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics'
import './SignCircle.css'

// Sign language circle (Sharan, 2026-12-30: "just a small circle with 2 hands doing the finger translations", then
// "drop it in a smaller circle on my video area"), a test on the English /tarot page. American Sign Language: known
// words are signed, the rest are fingerspelled, in English word order and without the face, so it is not full ASL:
// a Deaf signer must check `lines` before it is offered as a translation. Place it inside a positioned box.
// Each line: [what the page says, what the hands sign]. Tap to start, tap again to pause.
const loadTools = () => Promise.all([import('@three-ws/sign-language'), import('../lib/signFigure')])

export default function SignCircle({ lines }) {
  const canvas = useRef(null)
  const clock = useRef(0) // seconds into the current line, kept while paused
  const [tools, setTools] = useState(null)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [index, setIndex] = useState(0)
  const [now, setNow] = useState(null) // { word, signed, letter } being signed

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
    const { poseAt, drawHands, viewFor } = tools.figure
    const views = segments.map((s) => viewFor(clip, s))
    let frame
    let last
    let shown = ''
    let target = views.find(Boolean)
    const view = { ...target }
    // Closed, the hand rises into "hello" and stays there; visitors who prefer less motion just see the hello
    const hello = segments[0].start + (segments[0].end - segments[0].start) * 0.55
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = (stamp) => {
      const step = last === undefined ? 0 : Math.min(0.1, (stamp - last) / 1000)
      last = stamp
      if (playing || !open) clock.current += step
      const time = open ? Math.min(clock.current, clip.duration) : still ? hello : Math.min(clock.current, hello)
      const at = segments.findIndex((s) => time >= s.start && time <= s.end)
      const word = segments[at]
      const letter = word?.letters ? word.letters.findLastIndex((l) => time >= l.start) : -1
      target = views[at] ?? target
      const ease = step ? Math.min(1, step * 8) : 1
      for (const key of Object.keys(view)) view[key] += (target[key] - view[key]) * ease
      drawHands(canvas.current, poseAt(clip, time), view)
      const key = `${at}/${letter}`
      if (word && key !== shown) {
        shown = key
        setNow({ word: word.word, signed: word.signed, letter })
      }
      if (open ? !playing : time >= hello) return
      if (open && clock.current >= clip.duration + 0.4) {
        clock.current = 0
        if (index < lines.length - 1) setIndex(index + 1)
        else { setPlaying(false); setOpen(false); setIndex(0) }
        return
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [tools, lines, index, playing, open])

  const tap = () => {
    if (open) { setPlaying(!playing); return }
    clock.current = 0
    setOpen(true)
    setPlaying(true)
    track('sign_language_open', { page: 'tarot' })
  }

  if (failed) return null
  return (
    <div className={`sign-circle${open ? ' is-open' : ''}`}>
      <button type="button" className="sc-face" onClick={tap}
        aria-label={!open ? 'Watch this page in American Sign Language' : playing ? 'Pause signing' : 'Play signing'}>
        <canvas ref={canvas} width="360" height="360" aria-hidden="true" />
        {open && !playing && <span className="sc-paused" aria-hidden="true">▶</span>}
      </button>
      <span className="sc-tag" aria-hidden="true">
        {!open || !now ? 'ASL' : now.signed ? now.word
          : [...now.word].map((ch, i) => <span key={i} className={i === now.letter ? 'sc-on' : 'sc-off'}>{ch}</span>)}
      </span>
    </div>
  )
}
