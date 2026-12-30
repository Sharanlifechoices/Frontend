import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics'
import './SignCircle.css'

// Sign language circle (Sharan, 2026-12-30: "just a small circle with 2 hands doing the finger translations", then
// "drop it in a smaller circle on my video area"), a test on the English /tarot page. The hands follow the video:
// they move, pause and jump with it, so the video's own controls are theirs too. A tap makes the circle bigger.
// American Sign Language: known words are signed, the rest fingerspelled; key words only, in English word order and
// without the face, so it is not full ASL: a Deaf signer must check the cues before it is offered as a translation.
// Place it in the same positioned box as the video. cues: see data/houses2027Signs.js.
const loadTools = () => Promise.all([import('@three-ws/sign-language'), import('../lib/signFigure')])
const TIMING = { holdSeconds: 0.2, transitionSeconds: 0.12, leadSeconds: 0.1, tailSeconds: 0.15 }

export default function SignCircle({ video, cues }) {
  const canvas = useRef(null)
  const [failed, setFailed] = useState(false)
  const [big, setBig] = useState(false)
  const [now, setNow] = useState(null) // { word, signed, letter } being signed

  useEffect(() => {
    const film = video.current
    let frame
    let alive = true
    let stop = () => {}
    loadTools().then(([sign, figure]) => {
      if (!alive || !film) return
      const { poseAt, drawHands, viewFor } = figure
      const signs = sign.signLookup({ dominant: 'Right' })
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const compiled = []
      const compile = (i) => {
        if (!compiled[i]) {
          const { clip, segments } = sign.compileUtterance(cues[i][3], { signs, timing: TIMING })
          // Speed up only when the sentence is shorter than its signs
          const rate = Math.max(1, clip.duration / (cues[i][1] - cues[i][0]))
          compiled[i] = { clip, segments, rate, views: segments.map((s) => viewFor(clip, s)) }
        }
        return compiled[i]
      }
      let view
      let last
      let shown
      const draw = (stamp) => {
        // Before the video starts (or for visitors who prefer less motion) the hand just shows "hello"
        const idle = calm || (film.paused && film.currentTime === 0)
        const at = idle ? 0 : Math.max(0, cues.findLastIndex((c) => film.currentTime >= c[0]))
        const { clip, segments, rate, views } = compile(at)
        const time = idle ? (segments[0].start + segments[0].end) / 2
          : Math.min((film.currentTime - cues[at][0]) * rate, clip.duration)
        const n = Math.max(0, segments.findLastIndex((s) => time >= s.start))
        const target = views[n] ?? view ?? views.find(Boolean)
        const ease = view && !film.paused ? Math.min(1, ((stamp - last) / 1000) * 10) : 1
        last = stamp
        view = Object.fromEntries(Object.entries(target).map(([k, v]) => [k, view ? view[k] + (v - view[k]) * ease : v]))
        drawHands(canvas.current, poseAt(clip, time), view)
        const word = segments[n]
        const letter = word.letters ? word.letters.findLastIndex((l) => time >= l.start) : -1
        const key = idle ? 'idle' : `${at}/${n}/${letter}`
        if (key !== shown) {
          shown = key
          setNow(idle ? null : { word: word.word, signed: word.signed, letter })
        }
        if (!film.paused && !film.ended && !calm) frame = requestAnimationFrame(draw)
      }
      const redraw = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw) }
      const events = ['play', 'pause', 'seeked', 'ended']
      events.forEach((e) => film.addEventListener(e, redraw))
      stop = () => events.forEach((e) => film.removeEventListener(e, redraw))
      redraw()
    }).catch(() => { if (alive) setFailed(true) })
    return () => { alive = false; stop(); cancelAnimationFrame(frame) }
  }, [video, cues])

  const tap = () => {
    if (!big) track('sign_language_open', { page: 'tarot' })
    setBig(!big)
  }

  if (failed) return null
  return (
    <div className={`sign-circle${big ? ' is-big' : ''}`}>
      <button type="button" className="sc-face" onClick={tap} aria-pressed={big} aria-label="Bigger American Sign Language hands">
        <canvas ref={canvas} width="360" height="360" aria-hidden="true" />
      </button>
      <span className="sc-tag" aria-hidden="true">
        {!now ? 'ASL' : now.signed ? now.word
          : [...now.word].map((ch, i) => <span key={i} className={i === now.letter ? 'sc-on' : 'sc-off'}>{ch}</span>)}
      </span>
    </div>
  )
}
