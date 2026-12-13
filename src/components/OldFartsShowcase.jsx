import { Link } from 'react-router-dom'
import { FaWhatsapp } from 'react-icons/fa'
import { books } from '../data/booksData'
import { useCart } from '../context/cart-context'
import { catalogIdFor } from '../lib/catalog'
import { formatMoney } from '../lib/money'
import AddToCartButton from './commerce/AddToCartButton'
import { LANG, t } from '../i18n'
import './OldFartsShowcase.css'

// About page, first screen (Sharan, 2026-12-13), the Numerology formula for the Christmas crowd: the title
// and a short write-up on top, then Sharan's NumberSaySo intro video from the Gallery (the "Books" short, the
// first id in src/data/shorts.js) beside his six Old Fart's Guides, each with Buy now. Paid books are emailed
// by the backend as usual; "Ask on WhatsApp" opens the Contact Us form (consent first, then WhatsApp).
const INTRO_VIDEO_ID = 'REeJhK_Lvr0'
const GUIDES = books.filter((b) => typeof b.id !== 'number' && !b.comingSoon)

function Guide({ book }) {
  const { catalog } = useCart()
  const item = catalog?.byId[catalogIdFor(book)]
  return (
    <div className="of-card">
      <Link to={`/books/${book.id}`} className="of-cover-link">
        <img className="of-cover" src={book.cover} alt={t(book.title)} loading="lazy" />
      </Link>
      <p className="of-title">{t(book.title).replace("The Old Fart's Guide to ", '')}</p>
      <p className="of-sub">{t(book.subtitle)}</p>
      <div className="of-buy">
        {item && <span className="of-price">{formatMoney(item.price_minor, item.currency)}</span>}
        {item
          ? <AddToCartButton item={item} buyNow label={t('Buy now')} />
          : <Link to={`/books/${book.id}`} className="btn btn-primary"><span>{t('View')}</span></Link>}
      </div>
    </div>
  )
}

export default function OldFartsShowcase() {
  return (
    <section className="of-hero">
      <div className="container of-wrap">
        <div className="of-top">
          <p className="of-gift">{t('Christmas gifts from Baba Ji')}</p>
          <h1>{t('The Old Fart’s')} <span className="gradient-text">{t('Guides')}</span></h1>
          <p className="of-lead">{t('Six books written with a wink and a lifetime of living: Ayurveda, savings and forex, the Vedic gods, the Vedic sages, Claude, and love by numbers. Each comes with a free companion booklet and arrives by email the moment it is paid, so it is never too late to give one.')}</p>
        </div>

        <div className="of-stage">
          <div className="of-video">
            <iframe src={`https://www.youtube-nocookie.com/embed/${INTRO_VIDEO_ID}?playsinline=1&rel=0`}
              title={t('NumberSaySo books')} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          </div>
          <div className="of-side">
            <div className="of-grid">
              {GUIDES.map((b) => <Guide key={b.id} book={b} />)}
            </div>
            <div className="of-help">
              <span>{LANG !== 'en' ? t('These books are written in English.') : t('Instant download by email after payment.')}</span>
              <button type="button" className="btn btn-outline of-wa" onClick={() => window.dispatchEvent(new Event('open-contact'))}>
                <FaWhatsapp aria-hidden="true" /> <span>{t('Ask on WhatsApp')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
