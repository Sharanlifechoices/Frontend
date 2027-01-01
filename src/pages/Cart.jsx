import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaTrash, FaRegCalendarAlt } from 'react-icons/fa'
import { useAuth } from '../context/auth-context'
import { useCart } from '../context/cart-context'
import { checkoutCart } from '../lib/checkout'
import { sessionTime } from '../lib/dates'
import { formatMoney } from '../lib/money'
import { trackBeginCheckout, trackPurchase } from '../lib/analytics'
import AddToCartButton from '../components/commerce/AddToCartButton'
import ReminderChoice from '../components/commerce/ReminderChoice'
import ScheduleModal from '../components/commerce/ScheduleModal'
import '../components/commerce/Commerce.css'
import './Cart.css'
import { t, tNodes } from '../i18n'

const REC_TITLES = {
  people_also_liked: 'People also liked',
  explore_with_sharan: 'You might be interested in exploring with Sharan Babaji',
}

function Thumb({ item }) {
  return item.cover
    ? <img src={item.cover} alt="" className="cart-thumb" />
    : <span className="cart-thumb cart-thumb--icon" aria-hidden="true"><FaRegCalendarAlt /></span>
}

function Recommendations({ recs }) {
  const groups = Object.keys(REC_TITLES).map((reason) => ({ reason, picks: recs.filter((r) => r.reason === reason) })).filter((g) => g.picks.length)
  if (!groups.length) return null
  return (
    <div className="cart-recs">
      {groups.map(({ reason, picks }) => (
        <section key={reason}>
          <h2>{t(REC_TITLES[reason])}</h2>
          <div className="cart-rec-grid">
            {picks.map(({ item }) => (
              <article className="cart-rec" key={item.id}>
                <Thumb item={item} />
                <div className="cart-rec-info">
                  <Link to={item.route || '/books'}><strong>{t(item.title)}</strong></Link>
                  {item.subtitle && <span className="cm-muted">{t(item.subtitle)}</span>}
                  <span className="cart-price">{formatMoney(item.price_minor, item.currency)}</span>
                </div>
                <AddToCartButton item={item} label={t('Add')} variant="outline" />
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

const BOOK_MAIL_SEARCH = 'Welcome to the World of NumberSaysSo'
const BOOK_MAIL_FROM = 'info@my-lifechoices.com'

/** Where the book email went and how to find it if it was filed under Spam or Promotions. */
function MailHint({ sentTo, searchFor = t(BOOK_MAIL_SEARCH), from = BOOK_MAIL_FROM }) {
  return (
    <div className="cart-mailhint" role="note">
      {sentTo && <p>{tNodes('We’ve sent your book link to {email}.', { email: <strong>{sentTo}</strong> })}</p>}
      <p>
        {tNodes('Can’t find it? Search your mail for {words} and check your {spam} and {promotions} folders. If it’s there, mark it {notSpam} or move it to {primary} so future mail from {from} reaches you.', {
          words: <strong>&ldquo;{searchFor}&rdquo;</strong>, spam: <strong>{t('Spam')}</strong>, promotions: <strong>{t('Promotions')}</strong>,
          notSpam: <em>{t('Not spam')}</em>, primary: <em>{t('Primary')}</em>, from,
        })}
      </p>
    </div>
  )
}

function Receipt({ result }) {
  const { status, order } = result
  const mail = order?.confirmation_email
  const hasBook = order?.items.some((i) => i.pdf_url)
  return (
    <section className="cart-page">
      <div className="container cart-narrow">
        <div className="cart-receipt">
          <div className="success-icon">&#10003;</div>
          {status === 'paid' ? (
            <>
              <h1>{t('Thank you!')}</h1>
              <p>{hasBook ? t('Your payment is confirmed. A receipt with your book download links is on its way to your email.') : t('Your payment is confirmed. A receipt is on its way to your email.')}</p>
              {(mail || hasBook) && <MailHint sentTo={mail?.sent_to} searchFor={mail?.search_for} from={mail?.from} />}
              <ul className="cart-receipt-items">
                {order.items.map((i, n) => (
                  <li key={`${i.item_id}-${n}`}>
                    <span>{t(i.title)}{i.subtitle ? ` - ${t(i.subtitle)}` : ''}
                      {i.preferred_date && <em> · {sessionTime(i.preferred_date, i.preferred_time)} {t('(to be confirmed)')}</em>}
                    </span>
                    {i.pdf_url && <a href={i.pdf_url} target="_blank" rel="noopener noreferrer">{t('Download PDF')}</a>}
                  </li>
                ))}
              </ul>
              <p className="cart-total-line"><span>{t('Paid')}</span><strong>{formatMoney(order.total_minor, order.currency)}</strong></p>
            </>
          ) : (
            <>
              <h1>{t('Payment received')}</h1>
              <p>{tNodes('We could not confirm it with our server just now, but your payment went through. We are finishing your order and you will get an email shortly. You can also check {link} in a few minutes.', { link: <Link to="/profile">{t('your purchases')}</Link> })}</p>
              <MailHint />

            </>
          )}
          <div className="cm-actions">
            <Link to="/profile" className="btn-primary"><span>{t('View my purchases')}</span></Link>
            <Link to="/books" className="btn-outline"><span>{t('Keep browsing')}</span></Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Cart() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { items, total_minor: total, currency, notice, dismissNotice, removeItem, updateSchedule, refresh, recommendations } = useCart()
  const [recs, setRecs] = useState([])
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [rowError, setRowError] = useState('')
  const [result, setResult] = useState(null)
  const [reminder, setReminder] = useState('') // WhatsApp number, '' for none, null while it is incomplete
  const hasSession = items.some((i) => i.requires_schedule)

  useEffect(() => {
    let alive = true
    recommendations().then((r) => alive && setRecs(r)).catch(() => {})
    return () => { alive = false }
  }, [recommendations])

  const remove = async (id) => {
    setRowError('')
    try { await removeItem(id) } catch (e) { setRowError(e.message) }
  }

  const saveSchedule = async ({ date, time }) => {
    setBusy(true)
    setRowError('')
    try {
      await updateSchedule(editing.id, { date, time })
      setEditing(null)
    } catch (e) {
      setRowError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const pay = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    setBusy(true)
    setError('')
    trackBeginCheckout(items, total, currency)
    try {
      const outcome = await checkoutCart(hasSession ? reminder : '')
      if (outcome.status === 'dismissed') {
        setError(outcome.error ? t('Payment was not completed: {error}', { error: outcome.error }) : t('Payment was not completed. Your cart is unchanged.'))
      } else {
        trackPurchase({ order: outcome.order, items, totalMinor: total, currency })
        setResult(outcome)
        refresh().catch(() => {})
      }
    } catch (e) {
      setError(e.paymentId ? t('We could not verify your payment (reference {ref}). If you were charged, please contact us with this reference.', { ref: e.paymentId }) : e.message)
      if (e.status === 400 || e.status === 409) refresh().catch(() => {})
    } finally {
      setBusy(false)
    }
  }

  if (result) return <Receipt result={result} />

  return (
    <section className="cart-page">
      <div className="container cart-narrow">
        <h1 className="cart-title">{t('Your cart')}</h1>

        {notice && (
          <div className="cm-banner" role="status">
            {notice} <button type="button" className="cm-link" onClick={dismissNotice}>{t('Dismiss')}</button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="cart-empty">
            <p>{t('Your cart is empty.')}</p>
            <div className="cm-actions">
              <Link to="/books" className="btn-primary"><span>{t('Browse books')}</span></Link>
              <Link to="/numerology" className="btn-outline"><span>{t('Explore sessions')}</span></Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="cart-lines">
              {items.map((item) => (
                <li className="cart-line" key={item.id}>
                  <Thumb item={item} />
                  <div className="cart-line-info">
                    <strong>{t(item.title)}</strong>
                    {item.subtitle && <span className="cm-muted">{t(item.subtitle)}</span>}
                    {item.requires_schedule && (
                      <span className="cart-schedule">
                        <FaRegCalendarAlt /> {item.preferred_date ? sessionTime(item.preferred_date, item.preferred_time) : t('Choose a time')}
                        <button type="button" className="cm-link" onClick={() => setEditing(item)}>{t('Change')}</button>
                      </span>
                    )}
                  </div>
                  <span className="cart-price">{formatMoney(item.price_minor, item.currency)}</span>
                  <button type="button" className="cart-remove" onClick={() => remove(item.id)} aria-label={t('Remove {title}', { title: t(item.title) })}><FaTrash /></button>
                </li>
              ))}
            </ul>
            {rowError && <p className="cm-error" role="alert">{rowError}</p>}

            <div className="cart-summary">
              <p className="cart-total-line"><span>{t('Total')}</span><strong>{formatMoney(total, currency)}</strong></p>
              {!user && <p className="cm-muted">{t('Sign in or create a free account to check out. Your cart is saved and will be waiting for you.')}</p>}
              {error && <p className="cm-error" role="alert">{error}</p>}
              {user && hasSession && <ReminderChoice onChange={setReminder} />}
              <button type="button" className="btn-primary cart-pay" onClick={pay} disabled={busy || (hasSession && reminder === null)}>
                <span>{busy ? t('Please wait…') : user ? t('Pay {amount}', { amount: formatMoney(total, currency) }) : t('Sign in to check out')}</span>
              </button>
              <p className="cm-muted cart-secure">{t('Payments are processed securely by Razorpay.')}</p>
            </div>
          </>
        )}

        <Recommendations recs={recs} />
      </div>

      {editing && (
        <ScheduleModal
          title={editing.title} initial={{ date: editing.preferred_date || '', time: editing.preferred_time || '' }}
          confirmLabel={t('Save time')} busy={busy} error={rowError} onConfirm={saveSchedule} onClose={() => { setEditing(null); setRowError('') }}
        />
      )}
    </section>
  )
}
