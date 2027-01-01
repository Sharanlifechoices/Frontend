import { useState } from 'react'
import { useAuth } from '../../context/auth-context'
import { t } from '../../i18n'
import { fullWhatsApp } from '../../lib/whatsappNumber'
import { useMira } from '../../lib/useMira'

/** Tick box for the WhatsApp reminder before a session. WhatsApp asks for this agreement, so it is never ticked for them.
 *  Hidden while reminders are off on the server. Calls onChange with the number, '' for no reminder, or null while the number is unusable.
 *  `suggested` is a number they already typed on the page, filled in when they tick the box. */
export default function ReminderChoice({ onChange, suggested = '' }) {
  const { user } = useAuth()
  const { reminders } = useMira()
  const [wanted, setWanted] = useState(false)
  const [phone, setPhone] = useState(user?.phone || '')
  if (!reminders) return null

  const update = (nextWanted, nextPhone) => {
    setWanted(nextWanted)
    setPhone(nextPhone)
    onChange(nextWanted ? fullWhatsApp(nextPhone) || null : '')
  }

  return (
    <div className="cm-reminder">
      <label>
        <input type="checkbox" checked={wanted} onChange={(e) => update(e.target.checked, phone || suggested)} />
        <span>{t('Send me a WhatsApp reminder from My LifeChoices one hour before my session.')}</span>
      </label>
      {wanted && (
        <>
          <input
            type="tel" autoComplete="tel" value={phone} placeholder="+44 7700 900123"
            aria-label={t('Your WhatsApp number')} onChange={(e) => update(true, e.target.value)}
          />
          {!fullWhatsApp(phone) && <p className="cm-muted">{t('Please add your WhatsApp number with its country code, starting with +.')}</p>}
        </>
      )}
    </div>
  )
}
