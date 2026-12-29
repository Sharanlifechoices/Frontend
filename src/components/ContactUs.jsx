import { useState, useEffect } from 'react'
import { FaWhatsapp, FaTimes } from 'react-icons/fa'
import { WHATSAPP_NUMBER } from '../whatsapp'
import { useScrollLock } from '../hooks/useScrollLock'
import { track } from '../lib/analytics'
import { api } from '../lib/api'
import { getAttribution } from '../lib/attribution'
import { DateInput } from './auth/AuthParts'
import '../pages/auth/Auth.css'
import './ContactUs.css'
import { t } from '../i18n'

// The consent wording must match CONTACT_LEAD_CONSENT_TEXT (backend leads router) and MARKETING_CONSENT_TEXT
// (backend enquiries router): it is stored with each lead.
const CONTACT_CONSENT = 'I agree that My LifeChoices may contact me by email, phone or WhatsApp about my message.'
const MARKETING_CONSENT = 'Also send me occasional news about retreats, books and events. I can unsubscribe at any time.'
const EMPTY = { name: '', email: '', dob: '', contact_consent: false, marketing_consent: false, company: '' }

export default function ContactUs() {
  const [isOpen, setIsOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [sent, setSent] = useState(false)
  const [about, setAbout] = useState('')

  useScrollLock(isOpen)

  useEffect(() => {
    // The calculator passes the date of birth already typed and a line about the visitor's book.
    const handler = (e) => {
      const { dob, about: line = '' } = e.detail ?? {}
      if (dob) setForm((f) => ({ ...f, dob }))
      setAbout(line)
      setIsOpen(true)
    }
    window.addEventListener('open-contact', handler)
    return () => window.removeEventListener('open-contact', handler)
  }, [])

  const [dobError, setDobError] = useState('')
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.dob) {
      setDobError(t('Please enter your date of birth as DD/MM/YYYY.'))
      return
    }
    // Save the person in the CRM first (in the background, so WhatsApp still opens straight away and
    // is never blocked as a pop-up). If saving fails, the WhatsApp message still reaches Sharan.
    api.post('/contact-leads', { ...form, attribution: getAttribution() }, { auth: false }).catch(() => {})
    if (form.marketing_consent) track('newsletter_signup', { method: 'contact_us' })
    const text = `*New Enquiry - My LifeChoices*\n\n👤 Name: ${form.name}\n📧 Email: ${form.email}\n🎂 Date of Birth: ${form.dob}${about && `\n🔢 ${about}`}`
    track('generate_lead', { form: 'contact_whatsapp' })
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank')
    setSent(true)
    setTimeout(() => {
      setSent(false)
      setIsOpen(false)
      setForm(EMPTY)
    }, 2000)
  }

  return (
    <>
      <button className="contact-fab" onClick={() => { setAbout(''); setIsOpen(true) }} aria-label={t('Contact us')}>
        <FaWhatsapp className="contact-fab-icon" />
      </button>

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content contact-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsOpen(false)}>
              <FaTimes />
            </button>

            {sent ? (
              <div className="contact-success">
                <FaWhatsapp className="success-wa-icon" />
                <h3>{t('Opening WhatsApp…')}</h3>
                <p>{t('Your message is ready to send to Sharan.')}</p>
              </div>
            ) : (
              <>
                <div className="contact-modal-header">
                  <FaWhatsapp className="modal-wa-icon" />
                  <h3 className="contact-title">{t('Get in Touch')}</h3>
                  <p className="contact-subtitle">{t(`We'll connect with you on WhatsApp`)}</p>
                </div>

                <form onSubmit={handleSubmit} className="contact-form">
                  <div className="form-group">
                    <label>{t('Your Name')}</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder={t('Full name')}
                      value={form.name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>{t('Email ID')}</label>
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="your@email.com"
                      value={form.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>{t('Date of Birth')}</label>
                    {/* Typeable DD/MM/YYYY: phones show the number pad instead of a slow date wheel */}
                    <DateInput
                      className=""
                      value={form.dob}
                      max={new Date().toISOString().slice(0, 10)}
                      autoComplete="bday"
                      onChange={(v) => { setForm((f) => ({ ...f, dob: v })); setDobError('') }}
                    />
                    {dobError && <p className="auth-field-error" role="alert" style={{ color: '#fca5a5', fontSize: '0.82rem', marginTop: 6 }}>{dobError}</p>}
                  </div>

                  {/* Hidden from people; bots fill it in and are quietly ignored. */}
                  <input className="contact-hp" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.company} onChange={handleChange} />

                  <label className="contact-check">
                    <input type="checkbox" name="contact_consent" required checked={form.contact_consent} onChange={handleChange} />
                    <span>{t(CONTACT_CONSENT)} *</span>
                  </label>
                  <label className="contact-check">
                    <input type="checkbox" name="marketing_consent" checked={form.marketing_consent} onChange={handleChange} />
                    <span>{t(MARKETING_CONSENT)}</span>
                  </label>

                  <button type="submit" className="contact-submit">
                    <FaWhatsapp /> {t('Send on WhatsApp')}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
