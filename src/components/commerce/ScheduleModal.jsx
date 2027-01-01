import { useState } from 'react'
import { createPortal } from 'react-dom'
import { FaTimes } from 'react-icons/fa'
import { useScrollLock } from '../../hooks/useScrollLock'
import { addDays, BOOKING_WINDOW_DAYS, sgtToday } from '../../lib/dates'
import AskMira from './AskMira'
import TimeSlots from './TimeSlots'
import '../BookSession.css'
import './Commerce.css'
import { t } from '../../i18n'

/** Asks for a preferred date and time slot (Singapore time). Used when a session is added to the cart. */
export default function ScheduleModal({ title, initial, confirmLabel = t('Confirm'), busy = false, error = '', onConfirm, onClose }) {
  const [date, setDate] = useState(initial?.date || '')
  const [time, setTime] = useState(initial?.time || '')
  const min = sgtToday()
  const max = addDays(min, BOOKING_WINDOW_DAYS)
  useScrollLock(true)

  const pickDate = (value) => {
    setDate(value)
    setTime('')
  }

  // Rendered on <body>: inside a card (which lifts on hover) a fixed overlay would be trapped in the card.
  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content book-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t(title)}>
        <button className="modal-close" onClick={onClose} aria-label={t('Close')}><FaTimes /></button>
        <h3 className="book-title">{t(title)}</h3>
        <p className="book-subtitle">{t('When would you like to meet? Sharan’s team confirms the final time.')}</p>

        <div className="form-group">
          <label>{t('Preferred Date')} <span className="cm-muted">{t('(within {n} days)', { n: BOOKING_WINDOW_DAYS })}</span></label>
          <input type="date" min={min} max={max} value={date} onChange={(e) => pickDate(e.target.value)} />
        </div>

        <TimeSlots label={t('Preferred Time')} date={date} time={time} onPick={setTime} />

        {error && <p className="cm-error" role="alert">{error}</p>}
        <button
          type="button" className="btn-primary book-submit" disabled={!date || !time || busy}
          onClick={() => onConfirm({ date, time })}
        >
          <span>{busy ? t('Please wait…') : confirmLabel}</span>
        </button>
        <AskMira where="cart_booking" />
      </div>
    </div>,
    document.body,
  )
}
