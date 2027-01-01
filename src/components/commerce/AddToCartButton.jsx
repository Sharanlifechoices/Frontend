import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaShoppingCart } from 'react-icons/fa'
import { useCart } from '../../context/cart-context'
import { trackAddToCart } from '../../lib/analytics'
import ScheduleModal from './ScheduleModal'
import './Commerce.css'
import { t } from '../../i18n'

/**
 * Adds a catalog item to the cart.
 * - Sessions first ask for a preferred date and time.
 * - No account is needed: guests pay with just an email in the cart.
 * - `buyNow` goes straight to the cart (and checkout) after adding.
 */
export default function AddToCartButton({ item, label, buyNow = false, variant = 'primary' }) {
  const { addItem } = useCart()
  const navigate = useNavigate()
  const [scheduling, setScheduling] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const add = async (schedule = {}) => {
    setBusy(true)
    setError('')
    try {
      await addItem(item.id, schedule)
      trackAddToCart(item)
      setScheduling(false)
      if (buyNow) navigate('/cart')
      else {
        setAdded(true)
        timer.current = setTimeout(() => setAdded(false), 4000)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const click = () => (item.requires_schedule ? setScheduling(true) : add())

  return (
    <>
      {added ? (
        <Link to="/cart" className={`btn-${variant} cm-btn`}><span>{t('Added ✓ View cart')}</span></Link>
      ) : (
        <button type="button" className={`btn-${variant} cm-btn`} onClick={click} disabled={busy}>
          <FaShoppingCart /> <span>{busy && !scheduling ? t('Adding…') : (label || t('Add to cart'))}</span>
        </button>
      )}
      {error && !scheduling && <p className="cm-error" role="alert">{error}</p>}
      {scheduling && (
        <ScheduleModal
          title={item.title} confirmLabel={buyNow ? t('Continue to cart') : t('Add to cart')} busy={busy} error={error}
          onConfirm={add} onClose={() => { setScheduling(false); setError('') }}
        />
      )}
    </>
  )
}
