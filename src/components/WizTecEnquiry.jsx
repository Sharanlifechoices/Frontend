import { useState, useEffect } from 'react'
import { FaWhatsapp, FaTimes, FaCommentDots } from 'react-icons/fa'
import { WHATSAPP_NUMBER } from '../whatsapp'
import { useScrollLock } from '../hooks/useScrollLock'
import { track } from '../lib/analytics'
import { api } from '../lib/api'
import { getAttribution } from '../lib/attribution'
import { openWizTecEnquiry } from '../lib/wiztecEnquiry'
import './ContactUs.css'
import { t } from '../i18n'

// WizTec business enquiries (/wiztec). The page's WhatsApp buttons and this page's floating button open this
// form: it saves the person in the CRM as form "wiztec" (in the background), then opens WhatsApp as before.
// Open it from anywhere with openWizTecEnquiry('hero') from lib/wiztecEnquiry.js.
// The consent wording must match WIZTEC_CONSENT_TEXT (backend leads router) and MARKETING_CONSENT_TEXT
// (backend enquiries router): it is stored with each lead.
const CONTACT_CONSENT = 'I agree that WizTec and My LifeChoices may contact me by email, phone or WhatsApp about my enquiry.'
const MARKETING_CONSENT = 'Also send me occasional news about retreats, books and events. I can unsubscribe at any time.'
const EMPTY = { name: '', email: '', phone: '', business: '', need: '', contact_consent: false, marketing_consent: false, company: '' }

export default function WizTecEnquiry({ fab = false }) {
  const [isOpen, setIsOpen] = useState(false)
  const [where, setWhere] = useState('fab')
  const [form, setForm] = useState(EMPTY)
  const [sent, setSent] = useState(false)

  useScrollLock(isOpen)

  useEffect(() => {
    const handler = (e) => {
      setWhere(e.detail?.where || 'page')
      setIsOpen(true)
    }
    window.addEventListener('open-wiztec-enquiry', handler)
    return () => window.removeEventListener('open-wiztec-enquiry', handler)
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const openWhatsApp = (text) => window.open(`https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`, '_blank')

  const handleSubmit = (e) => {
    e.preventDefault()
    // Save first, in the background, so WhatsApp still opens straight away (never blocked as a pop-up).
    const { business, need, ...person } = form
    api.post('/contact-leads', { ...person, form: 'wiztec', wiztec: { business, need }, attribution: getAttribution() }, { auth: false }).catch(() => {})
    track('generate_lead', { form: 'wiztec' })
    track('wiztec_whatsapp_click', { location: where, with_form: true })
    if (form.marketing_consent) track('newsletter_signup', { method: 'wiztec' })
    const lines = ['*New WizTec enquiry*', '', `👤 Name: ${form.name}`, `📧 Email: ${form.email}`]
    if (form.business) lines.push(`🏢 Business: ${form.business}`)
    if (form.need) lines.push(`💡 Looking for: ${form.need}`)
    const text = lines.join('\n')
    openWhatsApp(text)
    setSent(true)
    setTimeout(() => {
      setSent(false)
      setIsOpen(false)
      setForm(EMPTY)
    }, 2000)
  }

  const skip = () => {
    track('wiztec_whatsapp_click', { location: where, with_form: false })
    openWhatsApp('')
    setIsOpen(false)
  }

  return (
    <>
      {fab && (
        <button className="contact-fab" onClick={() => openWizTecEnquiry('fab')} aria-label={t('Contact us')}>
          <FaCommentDots className="contact-fab-icon" />
          <span>{t('Contact Us')}</span>
        </button>
      )}

      {isOpen && (
        <div className="modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="modal-content contact-modal wiztec-enquiry-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsOpen(false)} aria-label={t('Close')}>
              <FaTimes />
            </button>

            {sent ? (
              <div className="contact-success">
                <FaWhatsapp className="success-wa-icon" />
                <h3>{t('Opening WhatsApp…')}</h3>
                <p>{t('Your message is ready to send to the WizTec team.')}</p>
              </div>
            ) : (
              <>
                <div className="contact-modal-header">
                  <FaWhatsapp className="modal-wa-icon" />
                  <h3 className="contact-title">{t('Talk to WizTec')}</h3>
                  <p className="contact-subtitle">{t('A few details, then we continue on WhatsApp')}</p>
                </div>

                <form onSubmit={handleSubmit} className="contact-form">
                  <div className="form-group">
                    <label>{t('Your Name')}</label>
                    <input type="text" name="name" required maxLength={120} placeholder={t('Full name')} value={form.name} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>{t('Email ID')}</label>
                    <input type="email" name="email" required placeholder="your@email.com" value={form.email} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>{t('WhatsApp number (optional)')}</label>
                    <input type="tel" name="phone" maxLength={40} placeholder="+65 ..." value={form.phone} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>{t('Your business')}</label>
                    <input type="text" name="business" maxLength={120} placeholder={t('e.g. a cafe in Singapore')} value={form.business} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label>{t('What would you like built? (optional)')}</label>
                    <input type="text" name="need" maxLength={500} placeholder={t('e.g. bookings, a website, a voice assistant')} value={form.need} onChange={handleChange} />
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
                  <button type="button" className="contact-skip" onClick={skip}>{t('Just open WhatsApp')}</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
