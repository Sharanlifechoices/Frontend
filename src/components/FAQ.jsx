import { useState } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import ContactForm from './ContactForm'
import './FAQ.css'
import { t } from '../i18n'

export default function FAQ({ items }) {
  const [openIndex, setOpenIndex] = useState(null)
  const [showContact, setShowContact] = useState(false)

  return (
    <section className="faq-section">
      <div className="container">
        <h2 className="section-title">{t('Frequently Asked')} <span className="gradient-text">{t('Questions')}</span></h2>
        <p className="section-subtitle">{t('Everything you need to know')}</p>

        <div className="faq-list">
          {items.map((item, index) => (
            <div
              key={index}
              className={`faq-item ${openIndex === index ? 'open' : ''}`}
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
            >
              <div className="faq-question">
                <span>{t(item.q)}</span>
                <FiChevronDown className="faq-arrow" />
              </div>
              <div className="faq-answer">
                <p>{t(item.a)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="faq-cta">
          <p>{t('Still confused?')}</p>
          <button className="btn-primary" onClick={() => setShowContact(true)}>
            <span>{t('Contact Us')}</span>
          </button>
        </div>
      </div>

      {showContact && <ContactForm onClose={() => setShowContact(false)} />}
    </section>
  )
}
