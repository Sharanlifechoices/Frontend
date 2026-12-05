import { books } from '../../data/booksData'
import { useCart } from '../../context/cart-context'
import { catalogIdFor } from '../../lib/catalog'
import ProductCard from './ProductCard'
import './Commerce.css'
import { t } from '../../i18n'

const karmicBooks = books.filter((b) => typeof b.id === 'number')
const moreBooks = books.filter((b) => typeof b.id !== 'number')

function Group({ list, catalog, wide = false }) {
  return (
    <div className="books-grid books-grid--3">
      {list.map((book) => (
        <ProductCard
          key={book.id}
          wide={wide}
          to={`/books/${book.id}`}
          cover={book.cover}
          label={t(book.numberLabel)}
          title={t(book.title)}
          subtitle={t(book.subtitle)}
          item={catalog?.byId[catalogIdFor(book)]}
          comingSoon={Boolean(book.comingSoon)}
        />
      ))}
    </div>
  )
}

/** Every book as a card (cover, title, price, add to cart). Prices come from the server catalog. */
export default function BooksGrid() {
  const { catalog } = useCart()

  return (
    <section className="books-grid-section">
      <div className="container">
        <div className="cm-section-head">
          <span className="section-label">{t('The Collection')}</span>
          <h2>{t('All')} <span className="gradient-text">{t('Books')}</span></h2>
          <p>{t('Nine karmic-number books, one for every birthday, plus more guides from Sharan. Add as many as you like to your cart.')}</p>
        </div>

        <Group list={karmicBooks} catalog={catalog} />

        <div className="cm-section-head cm-section-head--sub">
          <span className="section-label">{t('More from Sharan')}</span>
          <h2>{t('The Old Fart’s')} <span className="gradient-text">{t('Guides')}</span></h2>
        </div>

        <Group list={moreBooks} catalog={catalog} wide />
      </div>
    </section>
  )
}
