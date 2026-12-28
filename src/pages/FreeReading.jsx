import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { HiArrowLeft } from 'react-icons/hi'
import { api } from '../lib/api'
import { getAttribution } from '../lib/attribution'
import { metaContext, metaLead, metaReadingStart } from '../lib/metaPixel'
import { track } from '../lib/analytics'
import { LANG, LANGUAGES, switchLanguage, t } from '../i18n'
import BabaWidget from '../components/BabaWidget'
import './FreeReading.css'

// Languages the free-reading app itself has been translated into (tools/build_numbersayso.py)
const APP_LANGS = ['zh', 'ja', 'es']

// The NumberSaySo Guide app (Sharan's free reading) runs full screen in a frame from public/numbersayso/,
// built by tools/build_numbersayso.py. The app tells this page what happened:
// - "lead": the person filled in their details and ticked the consent box (PDF, WhatsApp or deeper reading).
//   We save them as a Contact Us lead (form "numbersayso_app") so Sharan sees them in the admin panel.
// - "reading_start" / "buy_book": counted in Google Analytics (reading type and number 1-9 only, never personal details).
// - "baba_talk": the visitor pressed Talk with Baba Ji; we show Baba's ElevenLabs button with their first name and number.
export default function FreeReading() {
  const frame = useRef(null)
  const saved = useRef(new Set())
  const [baba, setBaba] = useState(null)

  useEffect(() => {
    const onMessage = (ev) => {
      if (ev.origin !== window.location.origin || ev.source !== frame.current?.contentWindow) return
      const m = ev.data
      if (!m || m.source !== 'numbersayso') return
      const number = Number.isInteger(m.number) && m.number >= 1 && m.number <= 9 ? m.number : undefined
      if (m.type === 'baba_talk' && number) {
        setBaba({ number, name: String(m.name || '').trim().slice(0, 30) })
        track('baba_talk_open', { karmic_number: number })
      } else if (m.type === 'reading_start') {
        track('numbersayso_reading', { reading_type: m.mode === 'deep' ? 'deeper' : 'quick', karmic_number: number })
        metaReadingStart()
      } else if (m.type === 'buy_book') {
        track('numbersayso_buy_book', { karmic_number: number })
      } else if (m.type === 'lead' && m.lead) {
        const { lead, action } = m
        // Save once per person and step (a PDF then WhatsApp is one lead; a deeper-reading request is saved too).
        const key = `${String(lead.email || '').toLowerCase()}|${action === 'deep_reading' ? 'deep' : 'reading'}`
        if (saved.current.has(key)) return
        saved.current.add(key)
        const meta = metaContext()
        api.post('/contact-leads', {
          name: lead.name, email: lead.email, phone: lead.phone, dob: lead.dob,
          contact_consent: true, marketing_consent: !!lead.marketing_consent,
          form: 'numbersayso_app', details: lead.details, attribution: getAttribution(), meta,
        }, { auth: false }).catch(() => saved.current.delete(key))
        track('generate_lead', { form: action === 'deep_reading' ? 'numbersayso_deeper' : 'numbersayso_app' })
        metaLead(meta)
        if (lead.marketing_consent) track('newsletter_signup', { method: 'numbersayso_app' })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <div className="free-reading">
      <div className="free-reading-bar">
        <Link to="/" className="free-reading-back"><HiArrowLeft aria-hidden="true" /> My LifeChoices</Link>
        {/* Language buttons (Sharan, 2026-12-11): switch the app and the whole website, choice remembered (lc_lang). */}
        <div className="free-reading-langs" role="group" aria-label={t('Language')}>
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              lang={l.html}
              aria-pressed={l.code === LANG}
              className={l.code === LANG ? 'active' : ''}
              onClick={() => switchLanguage(l.code, '/free-reading')}
            >
              {l.short}
            </button>
          ))}
        </div>
        <span className="free-reading-title">{t('Free NumberSaySo Reading')} · <span className="free-reading-limited">{t('Limited period only')}</span></span>
      </div>
      <iframe
        ref={frame}
        className="free-reading-frame"
        src={APP_LANGS.includes(LANG) ? `/numbersayso/index.${LANG}.html` : '/numbersayso/index.html'}
        title={t('NumberSaySo Guide - your free reading with SharanJi')}
        allow="autoplay; clipboard-write"
      />
      {baba && <BabaWidget name={baba.name} number={baba.number} />}
    </div>
  )
}
