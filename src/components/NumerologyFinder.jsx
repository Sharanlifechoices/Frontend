import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DateInput } from './auth/AuthParts'
import { books } from '../data/booksData'
import { numberVideoIds, introVideoId } from '../data/numberVideos'
import { useCart } from '../context/cart-context'
import { catalogIdFor } from '../lib/catalog'
import AddToCartButton from './commerce/AddToCartButton'
import { track } from '../lib/analytics'
import { LANG, t } from '../i18n'
import '../pages/auth/Auth.css'
import '../components/commerce/Commerce.css'
import './NumerologyFinder.css'

// Numerology page (Sharan, 2026-12-12): name and date of birth across the top; below, the spinning NumberSaySo
// widget grid (the free-reading app in grid-only mode, so the calculation is exactly the app's) with the
// Gallery's 9:16 video for the visitor's number beside it, the same height. The grid returns the central
// number R = their NumberSaySo book; that number's Gallery video plays and their book is offered below.
const APP_LANGS = ['zh', 'ja', 'es']
const GRID_SRC = `/numbersayso/${APP_LANGS.includes(LANG) ? `widget.${LANG}.html` : 'widget.html'}?grid=1`

function videoFor(n) {
  const id = numberVideoIds[n]
  if (id) return { kind: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0` }
  return { kind: 'file', src: `/baba/${APP_LANGS.includes(LANG) ? `${LANG}/` : ''}day${n}.mp4` }
}

export default function NumerologyFinder({ heading = null, style }) {
  const frame = useRef(null)
  const video = useRef(null)
  const [ready, setReady] = useState(false)
  const [name, setName] = useState('')
  const [dob, setDob] = useState('')
  const [error, setError] = useState('')
  const [num, setNum] = useState(null)
  const { catalog } = useCart()

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      const m = e.data || {}
      if (m.type === 'nss_grid_ready') setReady(true)
      if (m.type === 'nss_grid_result' && Number.isInteger(m.R) && m.R >= 1 && m.R <= 9) {
        setNum(m.R)
        track('numerology_grid_reading', { karmic_number: m.R })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  useEffect(() => {
    if (num && video.current) video.current.play().catch(() => {})
  }, [num])

  const reveal = (e) => {
    e.preventDefault()
    if (!dob) return setError(t('Please enter your date of birth as DD/MM/YYYY.'))
    setError('')
    const [y, m, d] = dob.split('-').map(Number)
    frame.current?.contentWindow?.postMessage({ type: 'nss_grid_dob', d, m, y }, window.location.origin)
  }

  const book = num ? books.find((b) => b.id === num) : null
  const item = book ? catalog?.byId[catalogIdFor(book)] : null
  const vid = num ? videoFor(num) : null
  const first = name.trim().split(/\s+/)[0]

  return (
    <section className={`nf-section${heading ? ' nf-hero' : ''}`} style={style}>
      <div className="container">
        {!heading && (
          <>
            <p className="section-label">{t('Your NumberSaySo number')}</p>
            <h2 className="section-title">{t('Find your')} <span className="gold-text">{t('number')}</span></h2>
          </>
        )}
        <div className="nf-top">
          {heading}
          <form className="nf-form" onSubmit={reveal} noValidate>
            {heading && (
              <h2 className="nf-find">{t('Find your')} <span className="gold-text">{t('number')}</span></h2>
            )}
            <div className="nf-field">
              <label className="nf-label" htmlFor="nf-name">{t('Your first name')}</label>
              <input id="nf-name" className="nf-input" value={name} maxLength={60} autoComplete="given-name"
                placeholder={t('e.g. Maya')} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="nf-field">
              <label className="nf-label">{t('Date of birth (DD/MM/YYYY)')}</label>
              <DateInput className="nf-input" value={dob} max={new Date().toISOString().slice(0, 10)} autoComplete="bday"
                onChange={(v) => { setDob(v); setError('') }} />
            </div>
            <button type="submit" className="btn btn-primary nf-go" disabled={!ready}>
              <span>{ready ? t('Reveal my number') : t('Loading the grid…')}</span>
            </button>
            {error && <p className="nf-error" role="alert">{error}</p>}
          </form>
        </div>

        {/* widget grid far left, the 9:16 video beside it, the visitor's book far right: one screen */}
        <div className="nf-stage">
          <iframe ref={frame} className="nf-frame" src={GRID_SRC} title={t('Your NumberSaySo grid')} loading="lazy" />
          <div className="nf-video">
            {vid ? (
              vid.kind === 'youtube' ? (
                <iframe key={vid.src} src={vid.src} title={t('Your NumberSaySo video')}
                  allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              ) : (
                <video key={vid.src} ref={video} src={vid.src} poster="/baba/poster.jpg" controls playsInline autoPlay />
              )
            ) : (
              <iframe src={`https://www.youtube-nocookie.com/embed/${introVideoId}?autoplay=1&mute=1&playsinline=1&rel=0`}
                title={t('NumberSaySo books')} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            )}
          </div>
          <div className="nf-panel" aria-live="polite">
          {num && book ? (
            <>
              <p className="nf-number"><span>{num}</span> {first ? t('{name}, your number is', { name: first }) : t('Your number is')} {num} - {t(book.numberLabel.split(' - ')[1] || '')}</p>
              <div className="nf-bookrow">
                <img className="nf-cover" src={book.cover} alt={`${book.title} - ${t(book.subtitle)}`} loading="lazy" />
                <div className="nf-blurb">
                  <p className="nf-book-title">{t('Your book')}: {book.title} {num} - {t(book.subtitle)}</p>
                  {/* the book's own write-up, the same words as its book page */}
                  <p className="nf-desc">{t(book.description)}</p>
                  {item ? (
                    <div className="nf-buy">
                      <AddToCartButton item={item} buyNow label={t('Buy now')} />
                      <Link to={`/books/${num}`} className="btn btn-outline">{t('Read more')}</Link>
                    </div>
                  ) : (
                    <Link to={`/books/${num}`} className="btn btn-primary"><span>{t('See your book')}</span></Link>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="nf-wait">
              <img className="nf-cover" src="/covers/books-spread.jpg" alt="" aria-hidden="true" onError={(e) => { e.currentTarget.style.display = 'none' }} />
              <p>{t('Reveal your number to open your book here.')}</p>
            </div>
          )}
          </div>
        </div>
      </div>
    </section>
  )
}
