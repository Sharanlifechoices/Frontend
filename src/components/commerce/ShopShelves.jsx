import { buildShopItems } from '../../data/shopItems'
import { SHELVES } from '../../data/shelves'
import { useCart } from '../../context/cart-context'
import ProductCard from './ProductCard'
import './Commerce.css'
import { t } from '../../i18n'

const shopItems = buildShopItems() // static display data, built once

/** The shop's product cards, shelf by shelf, on /shop and /calculator. `only` limits it to some shelves. */
export default function ShopShelves({ only }) {
  const { catalog } = useCart()
  return SHELVES.filter((g) => !only || only.includes(g.shelf)).map(({ shelf, title, cols, wide }) => (
    <div key={shelf} id={`shelf-${shelf}`} className="shop-group">
      <h2 className="shop-group-title">{t(title)}</h2>
      <div className={`books-grid books-grid--${cols}`}>
        {shopItems.filter((p) => p.shelf === shelf).map((p) => (
          <ProductCard
            key={p.key}
            wide={wide}
            to={p.to}
            cover={p.cover}
            label={t(p.label)}
            title={t(p.title)}
            subtitle={t(p.subtitle)}
            item={catalog?.byId[p.catalogId]}
            comingSoon={p.comingSoon}
          />
        ))}
      </div>
    </div>
  ))
}
