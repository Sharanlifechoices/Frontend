import { Link, useParams } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import { books } from '../data/booksData'
import { useCart } from '../context/cart-context'
import { formatMoney } from '../lib/money'
import { catalogIdFor } from '../lib/catalog'
import AddToCartButton from '../components/commerce/AddToCartButton'
import BookLanguages from '../components/commerce/BookLanguages'
import ComingSoon from './ComingSoon'
import './BookDetail.css'
import '../components/commerce/Commerce.css'
import { t } from '../i18n'

export default function BookDetail() {
  const { bookId } = useParams()
  const { catalog } = useCart()
  const book = books.find(b => String(b.id) === bookId)

  if (!book || book.comingSoon || !book.description) return <ComingSoon />
  const wide = typeof book.id !== 'number' // Old Fart's guides have wide set covers

  // The price and the purchase itself always come from the server catalog, never from this file.
  const item = catalog?.byId[catalogIdFor(book)]

  return (
    <div className="book-detail-page">
      <div className="bd-orb bd-orb--purple" />
      <div className="bd-orb bd-orb--gold" />

      <div className="container bd-content">
        <Link to="/books" className="bd-back">
          <FaArrowLeft /> {t('Back to Books')}
        </Link>

        <div className={`bd-hero${wide ? ' bd-hero--wide' : ''}`}>
          <div className="bd-cover-wrap">
            <img src={book.cover} alt={`${t(book.title)} - ${t(book.subtitle)}`} className={`bd-cover${wide ? ' bd-cover--wide' : ''}`} />
          </div>

          <div className="bd-info">
            <span className="section-label">{t(book.numberLabel)}</span>
            <p className="bd-welcome">{t(book.welcome)}</p>
            <h1 className="bd-title">
              {t(book.title)} - <span className="gradient-text">{t(book.subtitle)}</span>
            </h1>
            <p className="bd-description">{t(book.description)}</p>
            <BookLanguages item={item} englishOnly="This book is written in English." />

            <div className="bd-buy">
              <span className="bd-price">{item ? formatMoney(item.price_minor, item.currency) : ' '}</span>
              {item ? (
                <div className="bd-buy-actions">
                  <AddToCartButton item={item} buyNow label={t('Buy now')} />
                  <AddToCartButton item={item} variant="outline" />
                </div>
              ) : (
                <p className="cm-muted">{t('Loading price…')}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
