import { useEffect, useRef, useState } from 'react'
import { track } from '../lib/analytics'
import { t } from '../i18n'
import './SignCircle.css'

// Sign language circle (Sharan, 2026-12-30): "just a small circle with 2 hands doing the finger translations", on his
// video, then "make them all play when they scroll accordingly and its always there for their use". A test on the
// English /tarot page and game. American Sign Language: known words are signed, the rest fingerspelled, in English
// word order and without the face, so it is not full ASL: a Deaf signer must check it before it is offered as a
// translation. Until then the button says "Test version".
// source.id says what is on screen; a new id starts the new signing by itself.
//   { id, video, cues }  the hands follow a video: they move, pause and jump with it (see data/houses2027Signs.js)
//     + signer: the address of a real signer's film of the same length, shown instead of the drawn hands
//   { id, lines }        the hands sign [[what is shown, what is signed, { step, to }], ...] once
//     step: a short "Step 2 of 7" above the words. to: the place to tap or type (a selector, in source.doc or this page):
//     it gets a glowing ring, and "Show me" takes the visitor there. If they do nothing, the last line is signed again.
// The full meaning is always written in plain words beside the hands (under the video while he speaks). The hands use
// whole signs only and spell nothing but names (Sharan, 2026-12-30); a line without a sign rests the hands and stays
// long enough to read. A tap makes the circle bigger, with Pause / Again.
const REPEAT_AFTER = 8000
const readingTime = (text) => 1.2 + text.split(' ').length * 0.32

// hands: false on the other language pages, where only a real signer's film may show, never the ASL hands
// floating: fixed on the screen. docked: on a phone, under the video instead of on it.
export default function SignCircle({ source, page, floating, docked, hands = true }) {
  const guides = Boolean(source.lines)
  const canvas = useRef(null)
  const [stage, setStage] = useState(null) // { compileLine, draw } once the hands are ready
  const [failed, setFailed] = useState(false)
  const [big, setBig] = useState(false)
  const [paused, setPaused] = useState(false)
  // Reduced motion: the words go on, the hands hold still until the visitor presses Play
  const [still, setStill] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [round, setRound] = useState(0) // "Again"
  const signer = useRef(null)
  const [noFilm, setNoFilm] = useState(false) // a signer's film that would not load: back to the drawn hands
  const filmed = source.signer && !noFilm
  const [now, setNow] = useState(null) // { text, word, signed, letter }
  const spot = useRef({ key: '', line: 0, time: 0 }) // where the lines are, kept while paused

  useEffect(() => {
    if (!hands) return
    let alive = true
    let painter
    import('../lib/signStage').then(async ({ createPainter, compileLine }) => {
      painter = await createPainter(canvas.current)
      if (alive) setStage({ compileLine, draw: painter.draw })
      else painter.dispose()
    }).catch(() => { if (alive) setFailed(true) })
    return () => { alive = false; painter?.dispose() }
  }, [hands])

  useEffect(() => {
    if (!stage) return
    const film = source.video?.current
    const compiled = new Map()
    const line = (words) => {
      if (!compiled.has(words)) compiled.set(words, stage.compileLine(words))
      return compiled.get(words)
    }
    const lines = source.lines
    const sayings = film ? source.cues.map((c) => c[3]) : lines.map((l) => l[1])
    // The hands for line i: its own signs, or resting at the end of the ones before it
    const handsFor = (i) => {
      const own = line(sayings[i])
      if (own) return { hands: own, resting: false }
      const before = sayings.slice(0, i).findLast((words) => line(words)) ?? sayings.find((words) => line(words)) ?? 'hello'
      return { hands: line(before), resting: true }
    }
    const key = `${source.id}/${round}`
    if (spot.current.key !== key) spot.current = { key, line: 0, time: 0 }
    const at = spot.current
    let frame
    let last
    let shown
    let again
    let repeats = 2

    // Each returns [text, compiled line, time, still moving, resting]
    const fromVideo = () => {
      const i = Math.max(0, source.cues.findLastIndex((c) => film.currentTime >= c[0]))
      const [start, end, text] = source.cues[i]
      const { hands, resting } = handsFor(i)
      const { clip, segments, holdAt } = hands
      if (film.paused && film.currentTime === 0) return ['', hands, segments[0].end / 2, false, false]
      if (paused || still) return [text, hands, segments[0].end / 2, !film.paused && !film.ended, true]
      // Speed up only when the sentence is shorter than its signs
      const rate = Math.max(1, clip.duration / (end - start))
      const time = resting ? holdAt : Math.min((film.currentTime - start) * rate, holdAt)
      return [text, hands, time, !film.paused && !film.ended, resting]
    }
    const fromLines = (step) => {
      if (!paused) at.time += step
      const lasts = (i) => Math.max(handsFor(i).resting ? 0 : handsFor(i).hands.clip.duration + 0.4, readingTime(lines[i][0]))
      if (at.time > lasts(at.line) && at.line < lines.length - 1) {
        at.line += 1
        at.time = 0
      }
      const { hands, resting } = handsFor(at.line)
      const { holdAt, segments } = hands
      const time = still ? segments[0].end / 2 : resting ? holdAt : Math.min(at.time, holdAt)
      return [lines[at.line][0], hands, time, !paused && (at.time < holdAt || at.line < lines.length - 1), resting]
    }
    const draw = (stamp) => {
      const step = last === undefined ? 0 : Math.min(0.5, (stamp - last) / 1000)
      last = stamp
      const [text, compiledLine, time, moving, resting] = film ? fromVideo() : fromLines(step)
      const hand = stage.draw(compiledLine, time, step)
      const extra = lines?.[at.line][2]
      const mark = `${text}/${hand.word}/${hand.letter}/${resting}`
      if (mark !== shown) {
        shown = mark
        setNow({ text, resting, ...extra, ...hand })
      }
      if (moving) frame = requestAnimationFrame(draw)
      else if (extra?.to && !paused && !still && repeats > 0) {
        clearTimeout(again)
        again = setTimeout(() => { repeats -= 1; at.time = 0; redraw() }, REPEAT_AFTER)
      }
    }
    const redraw = () => { cancelAnimationFrame(frame); last = undefined; frame = requestAnimationFrame(draw) }
    const events = film ? ['play', 'pause', 'seeked', 'ended'] : []
    events.forEach((e) => film.addEventListener(e, redraw))
    redraw()
    return () => { cancelAnimationFrame(frame); clearTimeout(again); events.forEach((e) => film.removeEventListener(e, redraw)) }
  }, [stage, source, paused, still, round])

  // The glowing ring around the place to tap or type
  const to = guides ? now?.to : undefined
  const place = () => to && (source.doc ?? document).querySelector(to)
  useEffect(() => {
    const el = to && (source.doc ?? document).querySelector(to)
    el?.classList.add('sc-point')
    return () => el?.classList.remove('sc-point')
  }, [source, to])
  const showPlace = () => {
    const el = place()
    el?.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
    el?.focus({ preventScroll: true })
  }

  // The signer's film keeps time with the main video
  useEffect(() => {
    const film = source.video?.current
    const own = signer.current
    if (!filmed || !film || !own) return
    const follow = () => {
      if (Math.abs(own.currentTime - film.currentTime) > 0.2) own.currentTime = film.currentTime
      own.playbackRate = film.playbackRate
      if (paused || film.paused || film.ended) own.pause()
      else own.play().catch(() => {})
    }
    const events = ['play', 'pause', 'seeked', 'ended', 'ratechange', 'timeupdate']
    events.forEach((e) => film.addEventListener(e, follow))
    follow()
    return () => events.forEach((e) => film.removeEventListener(e, follow))
  }, [source, filmed, paused])

  // Counted only when a visitor makes it bigger, not when it starts by itself (the Numbers page uses this event name)
  const tap = () => {
    if (!big) track('sign_language_play', { page })
    setBig(!big)
  }

  if (hands ? failed && !filmed : !filmed) return null
  return (
    <div className={`sign-circle${big ? ' is-big' : ''}${floating ? ' is-floating' : ''}${docked ? ' is-docked' : ''}${guides ? ' is-guiding' : ''} on-${page}`}>
      <div className="sc-face" onClick={tap} aria-hidden="true">
        <canvas ref={canvas} width="400" height="400" />
        {filmed && <video ref={signer} src={source.signer} muted playsInline preload="auto" onError={() => setNoFilm(true)} />}
      </div>
      <span className="sc-tag" aria-hidden="true">
        {filmed || !now?.text || now.resting ? null : now.signed ? now.word
          : [...now.word].map((ch, i) => <span key={i} className={i === now.letter ? 'sc-on' : 'sc-off'}>{ch}</span>)}
      </span>
      <button type="button" className="sc-label" onClick={tap} aria-expanded={big} title={hands ? 'American Sign Language' : undefined}>
        {big ? t('Make smaller') : t('Sign language')}
        {!big && !filmed && <small>Test version</small>}
      </button>
      {(big || (guides && now?.text)) && (
        <div className="sc-panel">
          {guides && now?.step && <b className="sc-step">{now.step}</b>}
          {guides && now?.text && <p>{now.text}</p>}
          {to && <button type="button" className="sc-show" onClick={showPlace}>Show me</button>}
          {big && <button type="button" onClick={() => { if (still) setStill(false); else setPaused(!paused) }}>{paused || still ? t('Play') : t('Pause')}</button>}
          {big && source.lines && <button type="button" onClick={() => { setPaused(false); setRound(round + 1) }}>Again</button>}
        </div>
      )}
    </div>
  )
}
