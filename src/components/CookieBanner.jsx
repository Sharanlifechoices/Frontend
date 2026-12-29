import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GA_ID, getChoice, setChoice, onChoiceChange } from '../lib/analytics'
import { META_PIXEL_ID, cameFromMeta, getAdsChoice, setAdsChoice } from '../lib/metaPixel'
import './CookieBanner.css'
import { t } from '../i18n'

// Sharan, 2026-12-12: the banner must not block the page. Only visitors in Europe (EU/EEA, UK, Switzerland:
// the places where analytics needs a yes first) are asked, in a small corner card. Everyone else is never
// asked: analytics is on by default for them (Consent Mode, see lib/analytics.js) and the footer's
// "Cookie settings" still lets anyone say no. Europe is guessed from the browser's time zone.
function inEurope() {
  try { return /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') } catch { return true }
}

// Advertising cookies (Meta Pixel) always need a yes, everywhere. To keep the page clear, only visitors who came from a
// Facebook or Instagram link, plus Europe, are asked; everyone else simply has no ad cookies. Until a Pixel ID is set
// the ad question does not exist and the banner is exactly as before.
const askFirst = () => (Boolean(GA_ID) && getChoice() === null && inEurope())
  || (Boolean(META_PIXEL_ID) && getAdsChoice() === null && (cameFromMeta || inEurope()))

function choose(analytics, ads) {
  setAdsChoice(ads)
  setChoice(analytics)
}

// Hidden when neither GA nor the Meta Pixel is set up.
export default function CookieBanner() {
  const [open, setOpen] = useState(askFirst)

  useEffect(() => onChoiceChange((reopen) => setOpen(reopen === true)), [])

  if (!open) return null

  if (META_PIXEL_ID) {
    return (
      <div className="cookie-banner" role="dialog" aria-live="polite" aria-label={t('Cookie choice')}>
        <p>
          {t('We count visits with Google Analytics cookies. May we also use Meta (Facebook and Instagram) cookies to see which of our ads work? We never send Meta your name, contact details, birth date or reading.')}{' '}
          <Link to="/privacy">{t('Privacy')}</Link>
        </p>
        <div className="cookie-banner-actions cookie-banner-actions--wrap">
          <button type="button" className="cookie-btn cookie-btn--no" onClick={() => choose('denied', 'denied')}>{t('No thanks')}</button>
          <button type="button" className="cookie-btn cookie-btn--no" onClick={() => choose('granted', 'denied')}>{t('Visits only')}</button>
          <button type="button" className="cookie-btn cookie-btn--yes" onClick={() => choose('granted', 'granted')}>{t('Accept both')}</button>
        </div>
      </div>
    )
  }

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
