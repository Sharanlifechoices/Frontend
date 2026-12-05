import { Link, useParams } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import './ComingSoon.css'
import { t } from '../i18n'

export default function ComingSoon({ title }) {
  const { bookId } = useParams()
  const displayTitle = title || (bookId ? t('Book {n}', { n: bookId }) : t('This Page'))

  return (
    <div className="cs-page">
      <div className="cs-orb cs-orb--purple" />
      <div className="cs-orb cs-orb--gold" />

      <div className="cs-content">
        <div className="cs-badge">{t('Coming Soon')}</div>

        <h1 className="cs-title">{displayTitle}</h1>

        <p className="cs-desc">
          {t(`We're working on something special. This content will be available soon - stay tuned.`)}
        </p>

        <div className="cs-divider" />

        <Link to={bookId ? '/books' : '/'} className="cs-back">
          <FaArrowLeft /> {bookId ? t('Back to Books') : t('Back to Home')}
        </Link>
      </div>
    </div>
  )
}
