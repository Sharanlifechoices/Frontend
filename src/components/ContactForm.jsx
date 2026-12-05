import { useState } from 'react'
import { FaTimes } from 'react-icons/fa'
import { t } from '../i18n'

export default function ContactForm({ onClose }) {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => {
      onClose()
    }, 2500)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <FaTimes />
        </button>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div style={{
              width: 60, height: 60,
              background: 'var(--gradient-accent)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.5rem', margin: '0 auto 20px', color: 'white'
            }}>&#10003;</div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', marginBottom: 8 }}>
              {t('Message Sent!')}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {t(`We'll reach out to you shortly. No charges at all!`)}
            </p>
          </div>
        ) : (
          <>
            <h3 style={{
              fontFamily: 'var(--font-heading)', fontSize: '1.8rem', marginBottom: 4,
              background: 'var(--gradient-accent)', WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent', backgroundClip: 'text'
            }}>
              {t(`Let's Connect`)}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 28 }}>
              {t(`Reach out - it's completely free, no obligations.`)}
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>{t('Full Name')}</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={t('Your name')}
                />
              </div>
              <div className="form-group">
                <label>{t('Email')}</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                />
              </div>
              <div className="form-group">
                <label>{t('Phone / WhatsApp')}</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+65 xxxx xxxx"
                />
              </div>
              <div className="form-group">
                <label>{t('Your Question')}</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={t('What would you like to know?')}
                  rows="3"
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                <span>{t('Send Message')}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
