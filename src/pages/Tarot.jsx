import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LANG, t } from '../i18n'
import { track } from '../lib/analytics'
import SignCircle from '../components/SignCircle'
import VideoWords from '../components/VideoWords'
import { houses2027Signers, houses2027Signs, houses2027Words } from '../data/houses2027Signs'
import { tarotPageSigns } from '../data/tarotPageSigns'
import './Tarot.css'

// The Tarot page (Sharan, 2026-12-20, from the claude.ai artifact "Tarot page - preview"): Free Vedic Tarot for a
// limited period. Like the Numerology page, Sharan's logo is the way in: the logo here (and the navbar logo on
// this page) opens /free-tarot, the Free Vedic Tarot 12 Houses game (public/tarot-app/, tools/build_vedic_tarot.py).
const logo = 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_400,c_limit/v1781609743/site/brand/logo.png'

// Your Houses 2027 (Sharan, 2026-12-29): Sharan Ji Baba's 16:9 video, one per language, made with our own
// video tools (his real clip and voice). Files: public/tarot-video/houses-2027[.<lang>].mp4 + .jpg poster.
const PHONE = '(max-width: 600px), (max-height: 500px)'
const VIDEO_LANGS = ['zh', 'ja', 'es']
const videoBase = `/tarot-video/houses-2027${VIDEO_LANGS.includes(LANG) ? `.${LANG}` : ''}`

const steps = [
  ['1. Your details', 'Your first name, date of birth and your question. Add your birth time and place if you know them.'],
  ['2. Your birth sky', 'Your NumberSaySo number, your birth chart and the planets in it now.'],
  ['3. Deal your twelve cards', 'Hold your question, shuffle and deal twelve cards into your twelve houses, then turn them all. The starred houses answer your question.'],
  ['4. Keep your reading', 'The story gathers your cards, your houses, your numbers and your stars into one reading. Download it as a PDF to keep.'],
]

const books = [
  ['Tarot Course Syllabus', 'All 78 cards: symbols, colours, the planets and signs behind them, upright and reversed meanings, and the reading methods.'],
  ['Tarot Student Workbook', 'Your practice journal: spreads, reading records and self-checks that build confidence step by step.'],
  ['Tarot Question Techniques', "The reader's art of asking: preparation, mantra, intention and the six keys to a clear question. Its own companion booklet, included."],
]

const faqs = [
  ['Is the reading really free?', 'Yes, for a limited period. Enter your details, pick and turn your cards and download your reading as a PDF.'],
  ['What do I need?', 'Your first name and date of birth. Your birth time and place are optional and make the planets more exact.'],
  ['What is the 12 Houses spread?', 'Twelve cards in four rows, one for each house of your Vedic chart. The starred houses answer your question, two clarifying cards can drop onto the houses you choose, and the bottom of the deck shows the hidden undercurrent.'],
  ['Will you keep my details?', 'Only if you tick the box when you download your PDF. You can ask us to remove them at any time.'],
  ['Can tarot tell my future?', 'Here tarot is for reflection. It shows energies and possibilities; your choices shape your path.'],
]

export default function Tarot() {
  // The video starts as soon as the page opens (Sharan, 2026-12-29: "it must start when they open, they can mute").
  // Browsers refuse sound before a visitor has touched the page, so if playing with sound is refused it plays
  // muted, and the first tap or key press anywhere turns the sound on (Sharan, 2026-12-30: "i want the video to turn
  // on and let the reader mute if they want when we open"). After that only the Mute button changes it.
  const film = useRef(null)
  const [needsSound, setNeedsSound] = useState(false)
  const [muted, setMuted] = useState(false)
  useEffect(() => {
    const v = film.current
    if (!v) return
    v.muted = false
    v.play().catch(() => {
      v.muted = true
      setNeedsSound(true)
      v.play().catch(() => {})
    })
  }, [])
  useEffect(() => {
    if (!needsSound) return
    const soundOn = () => {
      // Some keys (Escape, Shift) do not count as a touch, and sound without one would stop the video
      if (navigator.userActivation && !navigator.userActivation.isActive) return
      film.current.muted = false
      setNeedsSound(false)
    }
    const events = ['click', 'keydown']
    events.forEach((e) => window.addEventListener(e, soundOn, true))
    return () => events.forEach((e) => window.removeEventListener(e, soundOn, true))
  }, [needsSound])
  // The sign language circle follows the page (Sharan, 2026-12-30: "make them all play when they scroll accordingly"):
  // on the video while it is on screen, otherwise floating and signing the section in the middle of the screen.
  const page = useRef(null)
  // On a phone the circle never covers the video: it sits under it (SignCircle.css has the same rule)
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  useEffect(() => {
    const media = window.matchMedia(PHONE)
    const change = () => setPhone(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (LANG !== 'en' || !phone) return
    const el = page.current
    const lift = () => {
      const { top, bottom } = film.current.getBoundingClientRect()
      const inWay = top < window.innerHeight && bottom > window.innerHeight / 2
      el.style.setProperty('--film-lift', inWay ? `${Math.round(window.innerHeight - top + 8)}px` : '0px')
    }
    lift()
    window.addEventListener('scroll', lift, { passive: true })
    window.addEventListener('resize', lift)
    return () => { window.removeEventListener('scroll', lift); window.removeEventListener('resize', lift) }
  }, [phone])
  const [signs, setSigns] = useState(() => (LANG === 'en' ? { id: 'free', lines: tarotPageSigns.free }
    : { id: 'video', video: film, cues: houses2027Words[LANG], signer: houses2027Signers[LANG] }))
  useEffect(() => {
    if (LANG !== 'en') return
    let section = 'free'
    let onVideo = false
    const update = () => {
      const v = film.current
      const onFilm = onVideo && !v.ended
      const id = onFilm ? 'video' : onVideo ? 'start' : section
      setSigns((s) => (s.id === id ? s : onFilm ? { id, video: film, cues: houses2027Signs, signer: houses2027Signers.en } : { id, lines: tarotPageSigns[id] }))
    }
    const sections = new IntersectionObserver((entries) => {
      const entry = entries.findLast((e) => e.isIntersecting)
      if (entry) { section = entry.target.id; update() }
    }, { rootMargin: '-45% 0px -45% 0px' })
    page.current.querySelectorAll('section').forEach((el) => { if (tarotPageSigns[el.id]) sections.observe(el) })
    const video = new IntersectionObserver(([e]) => { onVideo = e.intersectionRatio >= 0.5; update() }, { threshold: 0.5 })
    const v = film.current
    video.observe(v)
    const events = ['ended', 'play', 'seeked'] // after the video: "Press Start my free reading"
    events.forEach((e) => v.addEventListener(e, update))
    return () => { sections.disconnect(); video.disconnect(); events.forEach((e) => v.removeEventListener(e, update)) }
  }, [])
  const docked = phone && (signs.id === 'video' || signs.id === 'start')
  return (
    <div className="tarot-page" ref={page}>
      <section className="tp-band" id="free">
        <div className="tp-in tp-hero">
          <div className="tp-copy">
            <span className="tp-tag">{t('Free for a limited period')}</span>
            <h1>{t('Free Vedic Tarot')}</h1>
            <p className="tp-lead">{t('The 12 Houses Vedic Tarot: twelve cards in four rows, one for each house of your Vedic chart, read through your own birth sky and your NumberSaySo numbers. With Sharan Ji Baba.')}</p>
            <ul className="tp-ticks">
              <li>{t("Your birth chart and the planets in it now")}</li>
              <li>{t('You shuffle and deal your own twelve cards')}</li>
              <li>{t("The story of your whole reading")}</li>
              <li>{t('Your reading as a PDF to keep')}</li>
            </ul>
            <div className="tp-row">
              <Link className="tp-btn tp-go tp-big" to="/free-tarot">{t('Start my free reading')}</Link>
              <a className="tp-btn" href="#course">{t('Learn tarot yourself')}</a>
            </div>
            <p className="tp-note">{t('You need only your first name and date of birth.')}</p>
          </div>
          {/* Your Houses 2027 video on the right of the first screen (Sharan, 2026-12-29: "put right hand side for
              the video, squeeze our portion to the left"); his logo stays the doorway to the game, just below it. */}
          <div className="tp-hero-film">
            <div className={`tp-film-wrap has-words${LANG === 'en' ? ' has-circle' : ''}`}>
              <video ref={film} className="tp-film" controls playsInline autoPlay preload="auto" poster={`${videoBase}.jpg`}
                onPlay={() => track('tarot_video_play', { video: 'houses_2027', lang: LANG })}
                onVolumeChange={(e) => { setMuted(e.currentTarget.muted); if (!e.currentTarget.muted) setNeedsSound(false) }}>
                <source src={`${videoBase}.mp4`} type="video/mp4" />
              </video>
              {/* Until then it covers the picture, so that a tap there gives sound instead of pausing the video */}
              {needsSound && <div className="tp-film-tap" aria-hidden="true" />}
              <button type="button" className="tp-sound" onClick={() => { if (!needsSound) film.current.muted = !muted }}>
                {needsSound ? <>🔊 {t('Tap for sound')}</> : muted ? <>🔊 {t('Sound on')}</> : <>🔇 {t('Mute')}</>}
              </button>
              <VideoWords video={film} cues={houses2027Words[LANG]} />
              <SignCircle source={signs} page="tarot" floating={!signs.video && !docked} docked={docked} hands={LANG === 'en'} />
            </div>
            <Link to="/free-tarot" className="tp-logo-mini" aria-label={t('Tap the logo to start your free Vedic Tarot reading')}>
              <span className="tp-logo-ring"><img src={logo} alt="My LifeChoices" /></span>
              <span className="tp-logo-cap">{t('Tap the logo to begin')}</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="tp-band tp-alt" id="how">
        <div className="tp-in">
          <h2>{t('How your free reading works')}</h2>
          <div className="tp-steps">
            {steps.map(([title, text]) => (
              <div className="tp-step" key={title}><b>{t(title)}</b><p>{t(text)}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="tp-band" id="course">
        <div className="tp-in tp-books">
          <img src="/covers/course-tarot.jpg" alt={t('The three books of the Tarot Learning Package')} loading="lazy" />
          <div>
            <p className="tp-eyebrow">{t('Tarot Learning Package')}</p>
            <h2>{t('Loved your reading? Learn to read the cards yourself')}</h2>
            {books.map(([title, text], i) => (
              <div className="tp-bk" key={title}><i>{i + 1}</i><h3>{t(title)}</h3><p>{t(text)}</p></div>
            ))}
            <div className="tp-row" style={{ marginTop: 16 }}>
              <Link className="tp-btn tp-go" to="/courses/tarot">{t('See the Tarot book set')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="tp-band tp-alt" id="more">
        <div className="tp-in">
          <h2>{t('Go deeper with Sharan Ji Baba')}</h2>
          <div className="tp-offers">
            <div className="tp-offer">
              <h3>{t('Personal reading')}</h3>
              <p>{t('One to one with Sharan Ji Baba: your full Vedic tarot, your numbers, your chart and the questions that matter to you now.')}</p>
              <button type="button" className="tp-btn tp-go" onClick={() => window.dispatchEvent(new Event('open-contact'))}>{t('Ask on WhatsApp')}</button>
            </div>
            <div className="tp-offer">
              <h3>{t('NumberSaySo numerology')}</h3>
              <p>{t("Your date of birth holds your numbers. Sharan Ji Baba's nine NumberSaySo books explain each number and its Vedic planet.")}</p>
              <Link className="tp-btn" to="/books">{t('See the numerology books')}</Link>
            </div>
            <div className="tp-offer">
              <h3>{t('Free NumberSaySo reading')}</h3>
              <p>{t('Already tried the cards? Meet your numbers too with the free NumberSaySo reading.')}</p>
              <Link className="tp-btn" to="/free-reading">{t('Free numerology reading')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="tp-band" id="honest">
        <div className="tp-in">
          <div className="tp-honest">
            <b>{t('The cards do not tell you what to think. They help you ask the right questions.')}</b><br />
            {t('Tarot here is for learning and reflection. It describes energies and possibilities, not fixed fate, and it does not replace medical, legal or financial advice.')}
          </div>
        </div>
      </section>

      <section className="tp-band tp-alt" id="faq">
        <div className="tp-in">
          <h2>{t('Questions')}</h2>
          <div>
            {faqs.map(([q, a]) => (
              <details className="tp-faq" key={q}><summary>{t(q)}</summary><p>{t(a)}</p></details>
            ))}
          </div>
          <p className="tp-note">{t('Card pictures from the 1909 Rider-Waite deck and a Marseille deck printed by Lequart, Paris.')}</p>
        </div>
      </section>
    </div>
  )
}
