import { Link, useParams } from 'react-router-dom'
import { FaArrowLeft, FaBookOpen } from 'react-icons/fa'
import { courses } from '../data/coursesData'
import { useCart } from '../context/cart-context'
import { catalogIdFor } from '../lib/catalog'
import { formatMoney } from '../lib/money'
import AddToCartButton from '../components/commerce/AddToCartButton'
import ComingSoon from './ComingSoon'
import './BookDetail.css'
import '../components/commerce/Commerce.css'
import { LANG, t } from '../i18n'

export default function CourseDetail() {
  const { courseSlug } = useParams()
  const { catalog } = useCart()
  const course = courses.find((c) => c.slug === courseSlug)

  if (!course) return <ComingSoon />

  // The price and the purchase itself always come from the server catalog, never from this file.
  const item = catalog?.byId[catalogIdFor(course)]

  return (
    <div className="book-detail-page">
      <div className="bd-orb bd-orb--purple" />
      <div className="bd-orb bd-orb--gold" />

      <div className="container bd-content">
        <Link to="/shop" className="bd-back">
          <FaArrowLeft /> {t('Back to Shop')}
        </Link>

        <div className="bd-hero bd-hero--wide">
          <div className="bd-cover-wrap">
            <img src={course.cover} alt={`${t(course.title)} - ${t(course.subtitle)}`} className="bd-cover bd-cover--wide" />
          </div>

          <div className="bd-info">
            <span className="section-label">{t(course.label)}</span>
            <p className="bd-welcome">{t(course.tagline)}</p>
            <h1 className="bd-title">
              {t(course.title)} - <span className="gradient-text">{t(course.subtitle)}</span>
            </h1>
            <p className="bd-description">{t(course.description)}</p>
            {LANG !== 'en' && <p className="cm-muted">{t('These books are written in English.')}</p>}

            <div className="cd-includes">
              <p className="cd-includes-title">{t('What’s included: 3 books in one download')}</p>
              <ul>
                {course.includes.map((book) => (
                  <li key={book.title}>
                    <FaBookOpen aria-hidden="true" />
                    <span><strong>{t(book.title)}</strong><small>{t(book.note)}</small></span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bd-buy">
              <span className="bd-price">{item ? formatMoney(item.price_minor, item.currency) : ' '}</span>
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
