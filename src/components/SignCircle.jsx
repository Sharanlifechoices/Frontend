import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics'
import './SignCircle.css'

// Sign language circle (Sharan, 2026-12-30): "just a small circle with 2 hands doing the finger translations", on his
// video, then "make them all play when they scroll accordingly and its always there for their use". A test on the
// English /tarot page and game. American Sign Language: known words are signed, the rest fingerspelled, in English
// word order and without the face, so it is not full ASL: a Deaf signer must check it before it is offered as a
// translation.
// source.id says what is on screen; a new id starts the new signing by itself.
//   { id, video, cues }  the hands follow a video: they move, pause and jump with it (see data/houses2027Signs.js)
//   { id, lines }        the hands sign [[what is shown, what is signed], ...] once
// Small, it only shows the hands. A tap makes it bigger, with the words and Pause / Again.
export default function SignCircle({ source, page, floating }) {
  const canvas = useRef(null)
  const [stage, setStage] = useState(null) // { compileLine, draw } once the hands are ready
  const [failed, setFailed] = useState(false)
  const [big, setBig] = useState(false)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [round, setRound] = useState(0) // "Again"
  const [now, setNow] = useState(null) // { text, word, signed, letter }
  const place = useRef({ key: '', line: 0, time: 0 }) // where the lines are, kept while paused

  useEffect(() => {
    let alive = true
    let painter
    import('../lib/signStage').then(async ({ createPainter, compileLine }) => {
      painter = await createPainter(canvas.current)
      if (alive) setStage({ compileLine, draw: painter.draw })
      else painter.dispose()
    }).catch(() => { if (alive) setFailed(true) })
    return () => { alive = false; painter?.dispose() }
  }, [])

  useEffect(() => {
    if (!stage) return
    const film = source.video?.current
    const compiled = new Map()
    const line = (words) => {
      if (!compiled.has(words)) compiled.set(words, stage.compileLine(words))
      return compiled.get(words)
    }
    const lines = source.lines?.filter(([, words]) => line(words))
    if (!film && !lines?.length) return
    const key = `${source.id}/${round}`
    if (place.current.key !== key) place.current = { key, line: 0, time: 0 }
    const at = place.current
    let frame
    let last
    let shown

    // Each returns [text, compiled line, time, still moving]
    const fromVideo = () => {
      const i = Math.max(0, source.cues.findLastIndex((c) => film.currentTime >= c[0]))
      const [start, end, text, words] = source.cues[i]
      const { clip, segments } = line(words)
      if (paused || (film.paused && film.currentTime === 0)) return ['', line(words), segments[0].end / 2, false]
      // Speed up only when the sentence is shorter than its signs
      const rate = Math.max(1, clip.duration / (end - start))
      return [text, line(words), Math.min((film.currentTime - start) * rate, clip.duration), !film.paused && !film.ended]
    }
    const fromLines = (step) => {
      if (!paused) at.time += step
      if (at.time > line(lines[at.line][1]).clip.duration + 0.4 && at.line < lines.length - 1) {
        at.line += 1
        at.time = 0
      }
      const [text, words] = lines[at.line]
      const { duration } = line(words).clip
      return [text, line(words), Math.min(at.time, duration), !paused && (at.time < duration || at.line < lines.length - 1)]
    }
    const draw = (stamp) => {
      const step = last === undefined ? 0 : Math.min(0.5, (stamp - last) / 1000)
      last = stamp
      const [text, compiledLine, time, moving] = film ? fromVideo() : fromLines(step)
      const hand = stage.draw(compiledLine, time, step)
      const mark = `${text}/${hand.word}/${hand.letter}`
      if (mark !== shown) {
        shown = mark
        setNow({ text, ...hand })
      }
      if (moving) frame = requestAnimationFrame(draw)
    }
    const redraw = () => { cancelAnimationFrame(frame); last = undefined; frame = requestAnimationFrame(draw) }
    const events = film ? ['play', 'pause', 'seeked', 'ended'] : []
    events.forEach((e) => film.addEventListener(e, redraw))
    redraw()
    return () => { cancelAnimationFrame(frame); events.forEach((e) => film.removeEventListener(e, redraw)) }
  }, [stage, source, paused, round])

  // Counted only when a visitor makes it bigger, not when it starts by itself (the Numbers page uses this event name)
  const tap = () => {
    if (!big) track('sign_language_play', { page })
    setBig(!big)
  }

  if (failed) return null
  return (
    <div className={`sign-circle${big ? ' is-big' : ''}${floating ? ' is-floating' : ''}`}>
      <button type="button" className="sc-face" onClick={tap} aria-expanded={big} aria-label="American Sign Language hands, bigger">
        <canvas ref={canvas} width="360" height="360" aria-hidden="true" />
      </button>
      <span className="sc-tag" aria-hidden="true">
        {!now?.text ? 'ASL' : now.signed ? now.word
          : [...now.word].map((ch, i) => <span key={i} className={i === now.letter ? 'sc-on' : 'sc-off'}>{ch}</span>)}
      </span>
      {big && (
        <div className="sc-panel">
          {floating && now?.text && <p>{now.text}</p>}
          <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'}</button>
          {source.lines && <button type="button" onClick={() => { setPaused(false); setRound(round + 1) }}>Again</button>}
        </div>
      )}
    </div>
  )
}
