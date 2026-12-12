import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DateInput } from './auth/AuthParts'
import { books } from '../data/booksData'
import { numberVideoIds } from '../data/numberVideos'
import { useCart } from '../context/cart-context'
import { catalogIdFor } from '../lib/catalog'
import AddToCartButton from './commerce/AddToCartButton'
import { track } from '../lib/analytics'
import { LANG, t } from '../i18n'
import '../pages/auth/Auth.css'
import '../components/commerce/Commerce.css'
import './NumerologyFinder.css'

// Numerology page (Sharan, 2026-12-12): the spinning NumberSaySo grid on the left (the free-reading app in
// grid-only mode, so the calculation is exactly the app's), and on the right the visitor's name and date of
// birth. The grid redraws for their date and returns the central number R = their NumberSaySo book; that
// number's video plays and their book is offered.
const APP_LANGS = ['zh', 'ja', 'es']
const GRID_SRC = `/numbersayso/${APP_LANGS.includes(LANG) ? `index.${LANG}.html` : 'index.html'}?grid=1`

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
        <div className="nf-grid">
          <div className="nf-left">
            <iframe ref={frame} className="nf-frame" src={GRID_SRC} title={t('Your NumberSaySo grid')} loading="lazy" />
          </div>
          <div className="nf-right">
            {heading}
            {heading && (
              <h2 className="nf-find">{t('Find your')} <span className="gold-text">{t('number')}</span></h2>
            )}
            <form className="nf-form" onSubmit={reveal} noValidate>
              <label className="nf-label" htmlFor="nf-name">{t('Your first name')}</label>
              <input id="nf-name" className="nf-input" value={name} maxLength={60} autoComplete="given-name"
                placeholder={t('e.g. Maya')} onChange={(e) => setName(e.target.value)} />
              <label className="nf-label">{t('Date of birth (DD/MM/YYYY)')}</label>
              <DateInput className="nf-input" value={dob} max={new Date().toISOString().slice(0, 10)} autoComplete="bday"
                onChange={(v) => { setDob(v); setError('') }} />
              {error && <p className="nf-error" role="alert">{error}</p>}
              <button type="submit" className="btn btn-primary nf-go" disabled={!ready}>
                <span>{ready ? t('Reveal my number') : t('Loading the grid…')}</span>
              </button>
            </form>

            {num && book && (
              <div className="nf-result" aria-live="polite">
                <p className="nf-hello">{first ? t('{name}, your number is', { name: first }) : t('Your number is')}</p>
                <p className="nf-number"><span>{num}</span> {t(book.numberLabel.split(' - ')[1] || '')}</p>
                <div className="nf-video">
                  {vid.kind === 'youtube' ? (
                    <iframe key={vid.src} src={vid.src} title={t('Your NumberSaySo video')}
                      allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
                  ) : (
                    <video key={vid.src} ref={video} src={vid.src} poster="/baba/poster.jpg" controls playsInline />
                  )}
                </div>
                <div className="nf-book">
                  <img src={book.cover} alt={`${book.title} - ${t(book.subtitle)}`} loading="lazy" />
                  <div>
                    <p className="nf-book-title">{t('Your book')}: {book.title} {num} - {t(book.subtitle)}</p>
                    {item ? (
                      <div className="nf-buy">
                        <AddToCartButton item={item} buyNow label={t('Buy now')} />
                        <Link to={`/books/${num}`} className="btn btn-outline">{t('Read more')}</Link>
                      </div>
                    ) : (
                      <Link to={`/books/${num}`} className="btn btn-primary">{t('See your book')}</Link>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
