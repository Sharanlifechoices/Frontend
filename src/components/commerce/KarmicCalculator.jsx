import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaWhatsapp } from 'react-icons/fa'
import { DateInput } from '../auth/AuthParts'
import AddToCartButton from './AddToCartButton'
import { books } from '../../data/booksData'
import { useAuth } from '../../context/auth-context'
import { useCart } from '../../context/cart-context'
import { catalogIdFor } from '../../lib/catalog'
import { niceDate } from '../../lib/dates'
import { calcKarmic, karmicFromDob } from '../../lib/karmic'
import { formatMoney } from '../../lib/money'
import { track } from '../../lib/analytics'
import { LANG, pathIn, t } from '../../i18n'
import '../../pages/auth/Auth.css'
import './Commerce.css'
import './KarmicCalculator.css'

const SHOP_LINKS = [
  { id: 'books', label: 'Books' },
  { id: 'courses', label: 'Courses' },
  { id: 'oldfarts', label: 'Old Fart’s Guides' },
]

// The short link people pass on. It carries no name, number or date of birth.
const shareUrl = () => `https://wa.me/?text=${encodeURIComponent(`${t('Find your karmic number and the book written for you:')} https://www.my-lifechoices.com${pathIn(LANG, '/calculator')}`)}`

const goldButton = {
  display: 'inline-flex', alignItems: 'center', gap: 10,
  padding: '13px 28px', borderRadius: 12,
  background: 'linear-gradient(135deg, #d4a853, #f0cc73)',
  color: '#050510', fontWeight: 700, fontSize: '0.92rem',
  textDecoration: 'none', letterSpacing: '0.4px',
}

// Signed-in visitors with a saved date of birth get their own number and book without typing anything.
function MyKarmicBox({ user }) {
  const mine = karmicFromDob(user.dob)
  if (!mine) {
    return (
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>
        <Link to="/profile" style={{ color: 'var(--accent-gold)' }}>{t('Add your date of birth')}</Link> {t('to your profile to see your own karmic number here.')}
      </p>
    )
  }
  return (
    <div style={{ marginBottom: 28, padding: '32px 24px', borderRadius: 16, background: 'rgba(212,168,83,0.1)', border: '1px solid rgba(212,168,83,0.45)' }}>
      <p style={{ fontSize: '0.72rem', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--accent-gold)', margin: '0 0 8px' }}>{t('Your birthday karmic number')}</p>
      <p style={{ fontSize: 'clamp(3.5rem, 10vw, 6rem)', fontWeight: 900, color: '#f0cc73', lineHeight: 1, margin: '0 0 12px' }}>{mine}</p>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24, lineHeight: 1.65 }}>
        {t('Born {date}. This book was written for you.', { date: niceDate(user.dob) })}
      </p>
      <Link to={`/books/${mine}`} style={goldButton}>{t('View your book - Book {n}', { n: mine })} <FaArrowRight /></Link>
    </div>
  )
}

// What a visitor sees after the calculation: their book with its price, the rest of the Shop, and WhatsApp.
function KarmicResult({ number, date, from }) {
  const { catalog } = useCart()
  const book = books.find((b) => b.id === number)
  const item = catalog?.byId[catalogIdFor(book)]
  const askOnWhatsApp = () => {
    track('whatsapp_click', { location: `karmic_${from}` })
    window.dispatchEvent(new CustomEvent('open-contact', { detail: { dob: date, about: `My karmic number is ${number}. I would like to know more about Book ${number} (${book.subtitle}) and what else suits me in the Shop.` } }))
  }
  return (
    <div className="kc-result" aria-live="polite">
      <p className="kc-kicker">{t('Your Karmic Number Is')}</p>
      <p className="kc-number">{number}</p>
      <div className="kc-book">
        <Link to={`/books/${number}`} className="kc-cover"><img src={book.cover} alt={`${t(book.title)} - ${t(book.subtitle)}`} /></Link>
        <div className="kc-book-text">
          <p className="book-card-label">{t(book.numberLabel)}</p>
          <h3>{t(book.title)}</h3>
          {item && <p className="book-card-price">{formatMoney(item.price_minor, item.currency)}</p>}
          <div className="kc-actions">
            {item && <AddToCartButton item={item} buyNow label={t('Buy now')} />}
            <Link to={`/books/${number}`} className="btn-outline cm-btn"><span>{t('View Book {n} - Your Karmic Book', { n: number })}</span></Link>
          </div>
        </div>
      </div>

      <p className="kc-kicker kc-more">{t('More for you in the Shop')}</p>
      <nav className="kc-shelves" aria-label={t('More for you in the Shop')}>
        {SHOP_LINKS.map(({ id, label }) => (
          <Link key={id} className="shop-chip" to={{ pathname: from === 'books' ? '/shop' : `/${from}`, search: `?shelf=${id}`, hash: '#shelves' }}>{t(label)}</Link>
        ))}
      </nav>

      <div className="kc-wa">
        <button type="button" className="kc-wa-btn" onClick={askOnWhatsApp}><FaWhatsapp aria-hidden="true" /> {t('Ask on WhatsApp')}</button>
        <a className="kc-wa-btn kc-wa-btn--line" href={shareUrl()} target="_blank" rel="noopener noreferrer" onClick={() => track('share', { method: 'whatsapp', content_type: 'calculator' })}>
          <FaWhatsapp aria-hidden="true" /> {t('Share with a friend')}
        </a>
      </div>
    </div>
  )
}

/** The date of birth calculator, shown on /books, /calculator and /shop (`from` is which one). */
export default function KarmicCalculator({ from = 'books' }) {
  const { user, ready } = useAuth()
  const [date, setDate] = useState('')
  const [karmic, setKarmic] = useState(null)
  const [error, setError] = useState('')

  const today = new Date().toISOString().split('T')[0]

  const calculate = () => {
    if (!date) return
    const chosen = new Date(date)
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    if (chosen > now) {
      setError(t('Date of birth cannot be in the future.'))
      setKarmic(null)
      return
    }
    if (chosen.getFullYear() < 1900) {
      setError(t('Please enter a valid date of birth after 1900.'))
      setKarmic(null)
      return
    }
    setError('')
    const number = calcKarmic(date)
    setKarmic(number)
    track('karmic_calculate', { karmic_number: number, from_page: from }) // the number only, never the date
  }

  return (
    <section id="calculator" style={{ padding: from === 'calculator' ? '130px 0 60px' : '80px 0 60px', background: 'rgba(5,5,20,0.35)' }}>
      <div className="container">
        <div style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
          <span className="section-label">{t('Find Your Book')}</span>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)', fontWeight: 800, marginBottom: 12, marginTop: 8 }}>
            {t('Discover Your')} <span className="gradient-text">{t('Karmic Number')}</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: 36, lineHeight: 1.7 }}>
            {t(`Enter your date of birth - we'll reveal which of Sharan's books was written for you.`)}
          </p>

          {ready && user && <MyKarmicBox user={user} />}

          <div className="card" style={{ padding: '40px 36px' }}>
            <label style={{ display: 'block', fontSize: '0.72rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 12 }}>
              {t('Date of Birth')}
            </label>
            <div style={{ marginBottom: 20 }}>
              <DateInput
                id="karmic-dob"
                value={date}
                max={today}
                autoComplete="bday"
                className=""
                onChange={v => { setDate(v); setKarmic(null); setError('') }}
                onEnter={calculate}
                style={{
                  width: '100%', padding: '14px 18px', borderRadius: 12,
                  border: '1px solid rgba(212,168,83,0.3)', background: 'rgba(212,168,83,0.06)',
                  color: 'var(--text-primary)', fontSize: '1.05rem', outline: 'none',
                  fontFamily: 'var(--font-body)', colorScheme: 'dark',
                }}
              />
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '8px 0 0' }}>{t('Type it as DD/MM/YYYY, or tap the calendar.')}</p>
            </div>
            <button
              onClick={calculate}
              disabled={!date}
              style={{
                width: '100%', padding: '14px 24px', borderRadius: 12, border: 'none',
                background: date ? 'linear-gradient(135deg, #d4a853, #f0cc73)' : 'rgba(212,168,83,0.2)',
                color: date ? '#050510' : 'var(--text-secondary)',
                fontSize: '0.95rem', fontWeight: 700, cursor: date ? 'pointer' : 'not-allowed',
                letterSpacing: '0.5px', fontFamily: 'var(--font-body)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              }}
            >
              {t('Calculate My Karmic Number')}
            </button>

            {error && (
              <p style={{ marginTop: 14, color: '#f87171', fontSize: '0.85rem', lineHeight: 1.5 }}>{error}</p>
            )}

            {karmic !== null && <KarmicResult number={karmic} date={date} from={from} />}
          </div>
        </div>
      </div>
    </section>
  )
}
