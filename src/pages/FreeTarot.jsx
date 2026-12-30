import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { HiArrowLeft } from 'react-icons/hi'
import { api } from '../lib/api'
import { getAttribution } from '../lib/attribution'
import { track } from '../lib/analytics'
import { LANG, LANGUAGES, switchLanguage, t } from '../i18n'
import SignCircle from '../components/SignCircle'
import { watchTarotGame } from '../lib/tarotGameSigns'
import './FreeReading.css'

// "dd/mm/yyyy" from the game -> "yyyy-mm-dd" for the server (anything else is left out).
const isoDob = (s) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || '').trim())
  return m ? `${m[3]}-${m[2]}-${m[1]}` : undefined
}
// The game in Chinese, Japanese and Spanish (Sharan, 2026-12-27): public/tarot-app/index.<lang>.html.
const APP_LANGS = ['zh', 'ja', 'es']
const intIn = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : undefined)

// Sharan's Free Vedic Tarot game (the 12 Houses, limited period) runs full screen in a frame from
// public/tarot-app/, built by tools/build_vedic_tarot.py (Sharan, 2026-12-27: it replaces the Celtic Cross game). It opens from the logo on the /tarot page. The game tells
// this page what happened:
// - "lead": the person asked for their PDF and ticked the consent box. We save them as a Contact Us lead
//   (form "tarot_app") so Sharan sees them in the admin panel.
// - "reading_start" / "buy_book": counted in Google Analytics (number 1-9 only, never personal details).
export default function FreeTarot() {
  const frame = useRef(null)
  const saved = useRef(new Set())
  // Sign language circle (Sharan, 2026-12-30, English test): guides people through their details, then signs the reading
  const [signs, setSigns] = useState(null)
  const stopSigns = useRef(null)
  useEffect(() => () => stopSigns.current?.(), [])
  const onGameLoad = () => {
    if (LANG !== 'en') return
    stopSigns.current?.()
    stopSigns.current = watchTarotGame(frame.current.contentWindow, setSigns)
  }

  useEffect(() => {
    const onMessage = (ev) => {
      if (ev.origin !== window.location.origin || ev.source !== frame.current?.contentWindow) return
      const m = ev.data
      if (!m || m.source !== 'tarot') return
      if (m.type === 'reading_start') {
        track('tarot_reading', { karmic_number: intIn(m.number, 1, 9) })
      } else if (m.type === 'buy_book') {
        track('tarot_buy_book', {})
      } else if (m.type === 'lead' && m.lead) {
        const { lead } = m
        const key = String(lead.email || '').toLowerCase()
        if (!key || saved.current.has(key)) return
        saved.current.add(key)
        const d = lead.details || {}
        api.post('/contact-leads', {
          name: lead.name, email: lead.email, dob: isoDob(lead.dob),
          contact_consent: true, marketing_consent: false, form: 'tarot_app',
          tarot: {
            number: intIn(d.number, 1, 9), birth_card: intIn(d.birth_card, 0, 21),
            question: String(d.question || '').slice(0, 200),
            birth_time: /^([01]?\d|2[0-3]):[0-5]\d$/.test(d.birth_time || '') ? d.birth_time : '',
            twin: typeof d.twin === 'boolean' ? d.twin : null,
          },
          attribution: getAttribution(),
        }, { auth: false }).catch(() => saved.current.delete(key))
        track('generate_lead', { form: 'tarot_app' })
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return (
    <div className="free-reading">
      <div className="free-reading-bar">
        <Link to="/tarot" className="free-reading-back"><HiArrowLeft aria-hidden="true" /> {t('Tarot')}</Link>
        <div className="free-reading-langs" role="group" aria-label={t('Language')}>
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              lang={l.html}
              aria-pressed={l.code === LANG}
              className={l.code === LANG ? 'active' : ''}
              onClick={() => switchLanguage(l.code, '/free-tarot')}
            >
              {l.short}
            </button>
          ))}
        </div>
        <span className="free-reading-title">{t('Free Vedic Tarot')} · <span className="free-reading-limited">{t('Limited period only')}</span></span>
      </div>
      <iframe
        ref={frame}
        className="free-reading-frame"
        src={APP_LANGS.includes(LANG) ? `/tarot-app/index.${LANG}.html` : '/tarot-app/index.html'}
        title={t('Tarot with Baba Ji - your free Vedic Tarot reading')}
        allow="autoplay; clipboard-write"
        onLoad={onGameLoad}
      />
      {signs && <SignCircle source={signs} page="free_tarot" floating />}
    </div>
  )
}
