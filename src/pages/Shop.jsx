import { useState } from 'react'
import { SHELVES } from '../data/shelves'
import { useCart } from '../context/cart-context'
import { languageNote } from '../lib/catalog'
import ShopShelves from '../components/commerce/ShopShelves'
import './ServicePage.css'
import '../components/commerce/Commerce.css'
import { t } from '../i18n'

const FILTERS = [
  { id: 'all', label: 'All', shelves: SHELVES.map((s) => s.shelf) },
  { id: 'books', label: 'Books', shelves: ['books'] },
  { id: 'courses', label: 'Courses', shelves: ['courses', 'masters'] },
  { id: 'oldfarts', label: 'Old Fart’s Guides', shelves: ['oldfarts'] },
]

export default function Shop() {
  const { catalog } = useCart()
  const [filter, setFilter] = useState('all')
  const note = languageNote(catalog, 'The books and course sets are written in English.')
  const active = FILTERS.find((f) => f.id === filter)

  return (
    <>
      <section className="page-hero" style={{ backgroundImage: 'linear-gradient(rgba(5,5,20,0.55), rgba(5,5,20,0.55)), url(https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_1920,c_limit/v1781609382/site/backgrounds/bg1.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="container hero-content">
          <span className="section-label">{t('Sharan’s Shop')}</span>
          <h1 className="fade-in"><span className="gradient-text">{t('Books & Courses')}</span></h1>
          <p className="fade-in fade-in-delay-1">{t('Every book and course from Sharan Babaji, in one place.')}</p>
          {note && <p className="fade-in fade-in-delay-1">{note}</p>}
        </div>
      </section>

      <section className="books-grid-section">
        <div className="container">
          <div className="shop-filters" role="group" aria-label={t('Filter products')}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`shop-chip${filter === f.id ? ' active' : ''}`}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {t(f.label)}
              </button>
            ))}
          </div>

          <ShopShelves only={active.shelves} />
        </div>
      </section>
    </>
  )
}
