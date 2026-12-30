import BooksGrid from '../components/commerce/BooksGrid'
import KarmicCalculator from '../components/commerce/KarmicCalculator'
import './ServicePage.css'

export default function Books() {
  return (
    <>
      <section style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url("https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_1920,c_limit/v1781609501/site/books/cover-banner.jpg")', backgroundSize: 'cover', backgroundPosition: 'center top', backgroundRepeat: 'no-repeat', minHeight: '100vh', width: '100%' }}>
      </section>

      <KarmicCalculator from="books" />
      <BooksGrid />
    </>
  )
}
