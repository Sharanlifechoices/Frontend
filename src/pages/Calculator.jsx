import KarmicCalculator from '../components/commerce/KarmicCalculator'
import ShopShelves from '../components/commerce/ShopShelves'
import './ServicePage.css'

// The one link Sharan sends on WhatsApp (2026-12-29): the calculator, then books 1-9, the courses and the Old Fart's Guides.
export default function Calculator() {
  return (
    <>
      <KarmicCalculator from="calculator" />
      <section className="books-grid-section">
        <div className="container"><ShopShelves /></div>
      </section>
    </>
  )
}
