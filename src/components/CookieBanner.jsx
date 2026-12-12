import { useEffect, useState } from 'react'
import { GA_ID, getChoice, setChoice, onChoiceChange } from '../lib/analytics'
import './CookieBanner.css'
import { t } from '../i18n'

// Sharan, 2026-12-12: the banner must not block the page. Only visitors in Europe (EU/EEA, UK, Switzerland:
// the places where analytics needs a yes first) are asked, in a small corner card. Everyone else is never
// asked: analytics is on by default for them (Consent Mode, see lib/analytics.js) and the footer's
// "Cookie settings" still lets anyone say no. Europe is guessed from the browser's time zone.
function inEurope() {
  try { return /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') } catch { return true }
}

// Hidden when no GA ID is set.
export default function CookieBanner() {
  const [open, setOpen] = useState(() => Boolean(GA_ID) && getChoice() === null && inEurope())

  useEffect(() => onChoiceChange((reopen) => setOpen(Boolean(GA_ID) && reopen === true)), [])

  if (!open) return null

  return (
    <div className="cookie-banner" role="dialog" aria-live="polite" aria-label={t('Cookie choice')}>
      <p>
        {t('We count visits with Google Analytics cookies. No advertising.')}
      </p>
      <div className="cookie-banner-actions">
        <button type="button" className="cookie-btn cookie-btn--no" onClick={() => setChoice('denied')}>{t('No thanks')}</button>
        <button type="button" className="cookie-btn cookie-btn--yes" onClick={() => setChoice('granted')}>{t('Accept')}</button>
      </div>
    </div>
  )
}
