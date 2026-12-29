import { Link } from 'react-router-dom'
import { courses } from '../data/coursesData'
import { useCart } from '../context/cart-context'
import { catalogIdFor } from '../lib/catalog'
import AddToCartButton from './commerce/AddToCartButton'
import BookLanguages from './commerce/BookLanguages'
import ChakraWidget from './ChakraWidget'
import { t } from '../i18n'
import './ChakraShowcase.css'

// Chakra Reading page, first screen (Sharan, 2026-12-13), the Numerology formula: the title on top, then in
// one screen the chakra widget on the left (Sharan moved it there) and the Tantra and Tarot book sets (Christmas gifts).
const SETS = ['tantra', 'tarot'].map((slug) => courses.find((c) => c.slug === slug)).filter(Boolean)

function SetCard({ course }) {
  const { catalog } = useCart()
  const item = catalog?.byId[catalogIdFor(course)]
  return (
    <div className="cs-card">
      <span className="cs-gift">{t('Christmas gift')}</span>
      <img className="cs-cover" src={course.cover} alt={`${t(course.title)} - ${t(course.subtitle)}`} loading="lazy" />
      <p className="cs-title">{t(course.title)}</p>
      <p className="cs-tagline">{t(course.tagline)}</p>
      <p className="cs-desc">{t(course.description)}</p>
      <BookLanguages item={item} className="cs-note" />
      <div className="cs-buy">
        {item && <AddToCartButton item={item} buyNow label={t('Buy now')} />}
        <Link to={`/courses/${course.slug}`} className="btn btn-outline">{t('Read more')}</Link>
      </div>
    </div>
  )
}

export default function ChakraShowcase({ heading }) {
  return (
    <section className="cs-hero">
      <div className="container cs-wrap">
        <div className="cs-top">{heading}</div>
        <div className="cs-stage">
          <div className="cs-widget"><ChakraWidget /></div>
          <div className="cs-sets">
            {SETS.map((c) => <SetCard key={c.slug} course={c} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
