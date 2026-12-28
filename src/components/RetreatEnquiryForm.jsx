import { useState } from 'react'
import { getAttribution } from '../lib/attribution'
import { metaContext, metaLead } from '../lib/metaPixel'
import { api } from '../lib/api'
import { useAuth } from '../context/auth-context'
import { track } from '../lib/analytics'
import './RetreatEnquiryForm.css'
import { t } from '../i18n'

// Retreat enquiry form. Saves to the CRM (POST /retreat-enquiries); the server emails the guest a thank-you
// and tells the team. Wording rule: no prices, dates or policies here beyond what the page already shows.
// The consent wording must match CONTACT_CONSENT_TEXT / MARKETING_CONSENT_TEXT in the backend enquiries router.
const CONTACT_CONSENT = 'I agree that My LifeChoices may contact me by email, phone or WhatsApp about this enquiry.'
const MARKETING_CONSENT = 'Also send me occasional news about retreats, books and events. I can unsubscribe at any time.'

const ROOMS = [
  { value: '', label: 'Choose (optional)' },
  { value: 'twin', label: 'Twin share' },
  { value: 'private', label: 'Private room' },
  { value: 'unsure', label: 'Not sure yet' },
]

export default function RetreatEnquiryForm() {
  const { user } = useAuth()
  const [form, setForm] = useState(() => ({
    name: user?.full_name || '', email: user?.email || '', phone: user?.phone || '', country: '',
    preferred_dates: '', guests: '1', room: '', message: '', contact_consent: false, marketing_consent: false, company: '',
  }))
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((errs) => (errs[key] ? { ...errs, [key]: undefined } : errs))
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const found = {}
    if (form.name.trim().length < 2) found.name = t('Please enter your name.')
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = t('Please enter a valid email.')
    if (!form.contact_consent) found.contact_consent = t('Please tick the box so we can reply to you.')
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    const meta = metaContext()
    try {
      await api.post('/retreat-enquiries', { ...form, guests: Number(form.guests) || null, attribution: getAttribution(), meta }, { auth: false })
      track('generate_lead', { form: 'retreat_enquiry' })
      metaLead(meta)
      if (form.marketing_consent) track('newsletter_signup', { method: 'retreat_enquiry' })
      setDone(true)
    } catch (err) {
      setErrors(err.fieldErrors || {})
      setError(err.status === 429 ? t('You have sent a few enquiries already. Please wait a little, or message us on WhatsApp.') : err.message)
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="card retreat-enquiry retreat-enquiry--done" role="status">
        <div className="retreat-enquiry-tick">&#10003;</div>
        <h3>{t('Thank you, {name}', { name: form.name.trim().split(' ')[0] })}</h3>
        <p>{t('We have received your enquiry, and Sharan Babaji or a member of our team will reply to you personally.')}</p>
        <p className="retreat-enquiry-small">{t('A copy has been sent to {email}. If you cannot see it, please check your Spam or Promotions folder.', { email: form.email.trim() })}</p>
      </div>
    )
  }

  const field = (key, label, input) => (
    <div className="form-group">
      <label htmlFor={`re-${key}`}>{t(label)}</label>
      {input}
      {errors[key] && <p className="retreat-enquiry-error">{errors[key]}</p>}
    </div>
  )

  return (
    <form className="card retreat-enquiry" onSubmit={submit} noValidate>
      <div className="retreat-enquiry-grid">
        {field('name', 'Full name *', <input id="re-name" type="text" maxLength={120} autoComplete="name" value={form.name} onChange={set('name')} />)}
        {field('email', 'Email *', <input id="re-email" type="email" maxLength={200} autoComplete="email" value={form.email} onChange={set('email')} />)}
        {field('phone', 'Phone / WhatsApp', <input id="re-phone" type="tel" maxLength={40} autoComplete="tel" placeholder="+65 xxxx xxxx" value={form.phone} onChange={set('phone')} />)}
        {field('country', 'Country', <input id="re-country" type="text" maxLength={80} autoComplete="country-name" value={form.country} onChange={set('country')} />)}
        {field('preferred_dates', 'When would you like to come?', <input id="re-preferred_dates" type="text" maxLength={120} placeholder={t('e.g. March 2027, or flexible')} value={form.preferred_dates} onChange={set('preferred_dates')} />)}
        {field('guests', 'How many people?', <input id="re-guests" type="number" min={1} max={50} inputMode="numeric" value={form.guests} onChange={set('guests')} />)}
        {field('room', 'Room preference', (
          <select id="re-room" value={form.room} onChange={set('room')}>
            {ROOMS.map((r) => <option key={r.value} value={r.value}>{t(r.label)}</option>)}
          </select>
        ))}
      </div>
      {field('message', 'Your questions', <textarea id="re-message" rows={4} maxLength={3000} placeholder={t('Anything you would like to know')} value={form.message} onChange={set('message')} />)}

      {/* Hidden from people; bots fill it in and are quietly ignored. */}
      <input className="retreat-enquiry-hp" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={set('company')} />

      <label className="retreat-enquiry-check">
        <input type="checkbox" checked={form.contact_consent} onChange={set('contact_consent')} />
        <span>{t(CONTACT_CONSENT)} *</span>
      </label>
      {errors.contact_consent && <p className="retreat-enquiry-error">{errors.contact_consent}</p>}
      <label className="retreat-enquiry-check">
        <input type="checkbox" checked={form.marketing_consent} onChange={set('marketing_consent')} />
        <span>{t(MARKETING_CONSENT)}</span>
      </label>
      <p className="retreat-enquiry-small">{form.marketing_consent ? t('We use your details only to answer your enquiry and to send the news you asked for.') : t('We use your details only to answer your enquiry.')}</p>

      {error && <p className="retreat-enquiry-error" role="alert">{error}</p>}
      <button type="submit" className="btn-primary" disabled={busy} style={{ width: '100%', justifyContent: 'center' }}>
        <span>{busy ? t('Sending…') : t('Send my enquiry')}</span>
      </button>
    </form>
  )
}
