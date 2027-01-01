import { Link } from 'react-router-dom'
import { formatMoney } from '../../lib/money'
import AddToCartButton from './AddToCartButton'
import BookLanguages from './BookLanguages'
import './Commerce.css'
import { t } from '../../i18n'

/**
 * One shop card for a book or a course: cover, title, price, View + Add to cart.
 * `item` is the server catalog entry (price, id); while it is missing the button is disabled,
 * and `comingSoon` cards have no price and no buy button.
 */
export default function ProductCard({ to, cover, label, title, subtitle, item, comingSoon = false, wide = false }) {
  return (
    <article className="book-card">
      <Link to={to} className={`book-card-cover${wide ? ' book-card-cover--wide' : ''}`} aria-label={subtitle ? `${title} - ${subtitle}` : title}>
        <img src={cover} alt="" loading="lazy" />
        {comingSoon && <span className="book-card-badge">{t('Coming soon')}</span>}
      </Link>
      <div className="book-card-body">
        {label && <span className="book-card-label">{label}</span>}
        <h3>{title}</h3>
        {subtitle && <p className="book-card-sub">{subtitle}</p>}
        {item?.languages?.length > 1 && <BookLanguages item={item} />}
        <p className="book-card-price">{item && !comingSoon ? formatMoney(item.price_minor, item.currency) : ' '}</p>
        <div className="book-card-actions">
          {comingSoon ? (
            <button type="button" className="btn-outline cm-btn" disabled><span>{t('Coming soon')}</span></button>
          ) : (
            <>
              <Link to={to} className="btn-outline cm-btn"><span>{t('View')}</span></Link>
              {item ? <AddToCartButton item={item} /> : <button type="button" className="btn-outline cm-btn" disabled><span>{t('Loading…')}</span></button>}
            </>
          )}
        </div>
      </div>
    </article>
  )
}
