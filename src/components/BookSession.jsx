import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaCalendarCheck, FaTimes } from 'react-icons/fa'
import { useAuth } from '../context/auth-context'
import { useCart } from '../context/cart-context'
import { checkoutSession } from '../lib/checkout'
import { addDays, BOOKING_WINDOW_DAYS, niceDate, sgtToday } from '../lib/dates'
import { formatMoney } from '../lib/money'
import { useScrollLock } from '../hooks/useScrollLock'
import AskMira from './commerce/AskMira'
import ReminderChoice from './commerce/ReminderChoice'
import TimeSlots from './commerce/TimeSlots'
import './BookSession.css'
import './commerce/Commerce.css'
import { t } from '../i18n'

// "Book Your Session" button, present on every page. Signed-out visitors are sent to sign in first;
// signed-in users only choose the service, date and time (their details come from the profile).
export default function BookSession() {
  const { user, ready } = useAuth()
  const { catalog } = useCart()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  // Emails link to /?book=1: signed-in visitors land on the open booking window, others are sent to sign in first.
  const fromLink = new URLSearchParams(search).has('book')
  const [openedByHand, setIsOpen] = useState(false)
  const isOpen = openedByHand || (fromLink && !!user)
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [reminder, setReminder] = useState('') // WhatsApp number, '' for none, null while it is incomplete
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const min = sgtToday()
  const max = addDays(min, BOOKING_WINDOW_DAYS)
  const services = catalog?.items.filter((i) => i.type === 'service' && i.price_minor != null) ?? []
  const service = services.find((s) => s.id === serviceId)

  useScrollLock(isOpen)

  useEffect(() => {
    if (fromLink && ready && !user) navigate('/login', { state: { from: pathname + search }, replace: true })
  }, [fromLink, ready, user, navigate, pathname, search])

  const open = () => {
    if (!user) {
      navigate('/login', { state: { from: pathname } })
      return
    }
    setIsOpen(true)
  }

  const close = () => {
    setIsOpen(false)
    if (fromLink) navigate(pathname, { replace: true })
    setResult(null)
    setError('')
  }

  const pickDate = (value) => {
    setDate(value)
    setTime('')
  }

  const pay = async (e) => {
    e.preventDefault()
    if (!service || !date || !time || busy || reminder === null) return
    setBusy(true)
    setError('')
    try {
      const outcome = await checkoutSession({ item_id: service.id, preferred_date: date, preferred_time: time, reminder_phone: reminder })
      if (outcome.status === 'dismissed') setError(outcome.error ? t('Payment was not completed: {error}', { error: outcome.error }) : t('Payment was not completed. You have not been charged.'))
      else setResult(outcome)
    } catch (err) {
      setError(err.paymentId ? t('We could not verify your payment (reference {ref}). If you were charged, please contact us with this reference.', { ref: err.paymentId }) : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button className="book-session-fab" onClick={open} aria-label={t('Book your session')}>
        <span className="fab-pulse" />
        <FaCalendarCheck className="fab-icon" />
        <span className="fab-text">{t('Book Your Session')}</span>
      </button>

      {isOpen && (
        <div className="modal-overlay" onClick={close}>
          <div className="modal-content book-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t('Book your session')}>
            <button className="modal-close" onClick={close} aria-label={t('Close')}><FaTimes /></button>

            {result ? (
              <div className="book-success">
                <div className="success-icon">&#10003;</div>
                <h3>{result.status === 'paid' ? t('Booking received!') : t('Payment received')}</h3>
                <p>
                  {result.status === 'paid'
                    ? t('Thank you{name}! A receipt is on its way to your email, and Sharan’s team will confirm your session time.', { name: user?.full_name ? `, ${user.full_name.split(' ')[0]}` : '' })
                    : t('We are finishing your booking and you will get an email shortly.')}
                </p>
                <div className="cm-actions">
                  <Link to="/profile" className="btn-primary" onClick={close}><span>{t('View my bookings')}</span></Link>
                </div>
                <AskMira where="booked" />
              </div>
            ) : (
              <>
                <h3 className="book-title">{t('Book Your Session')}</h3>
                <p className="book-subtitle">{t('Booking as {name}. Choose a time that works for you.', { name: user?.full_name || user?.email })}</p>

                <form onSubmit={pay}>
                  <div className="form-group">
                    <label>{t('Service')}</label>
                    <select required value={serviceId} onChange={(e) => setServiceId(e.target.value)} disabled={!catalog}>
                      <option value="">{catalog ? t('Select a service') : t('Loading…')}</option>
                      {services.map((s) => <option key={s.id} value={s.id}>{t(s.title)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{t('Preferred Date')} <span className="cm-muted">{t('(within {n} days)', { n: BOOKING_WINDOW_DAYS })}</span></label>
                    <input type="date" required min={min} max={max} value={date} onChange={(e) => pickDate(e.target.value)} />
                  </div>
                  <TimeSlots label={t('Preferred Time')} date={date} time={time} onPick={setTime} />
                  <ReminderChoice onChange={setReminder} />
                  {error && <p className="cm-error" role="alert">{error}</p>}
                  <button type="submit" className="btn-primary book-submit" disabled={!service || !time || busy || reminder === null}>
                    <span>{busy ? t('Opening payment…') : service ? t('Pay {amount} & Confirm', { amount: formatMoney(service.price_minor, service.currency) }) : t('Choose a service')}</span>
                  </button>
                  {date && time && <p className="cm-muted cm-center">{t('{day}, {time} Singapore time', { day: niceDate(date), time })}</p>}
                </form>
                <AskMira where="booking" />
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
