import { useEffect, useState } from 'react'
import { GA_ID, getChoice, setChoice, onChoiceChange } from '../lib/analytics'
import './CookieBanner.css'
import { t } from '../i18n'

// Asks once whether we may count visits with Google Analytics. Hidden when no GA ID is set.
export default function CookieBanner() {
  const [open, setOpen] = useState(() => Boolean(GA_ID) && getChoice() === null)

  useEffect(() => onChoiceChange((reopen) => setOpen(Boolean(GA_ID) && reopen === true)), [])

  if (!open) return null

  return (
    <div className="cookie-banner" role="dialog" aria-live="polite" aria-label={t('Cookie choice')}>
      <p>
        {t(`We use Google Analytics cookies to count visits and see which pages help people most.
        No advertising, and we never share your name or email with it.`)}
      </p>
      <div className="cookie-banner-actions">
        <button type="button" className="cookie-btn cookie-btn--no" onClick={() => setChoice('denied')}>{t('No thanks')}</button>
        <button type="button" className="cookie-btn cookie-btn--yes" onClick={() => setChoice('granted')}>{t('Accept')}</button>
      </div>
    </div>
  )
}
