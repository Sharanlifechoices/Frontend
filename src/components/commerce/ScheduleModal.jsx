import { useState } from 'react'
import { createPortal } from 'react-dom'
import { FaTimes } from 'react-icons/fa'
import { useScrollLock } from '../../hooks/useScrollLock'
import { addDays, BOOKING_WINDOW_DAYS, sgtToday } from '../../lib/dates'
import AskMira from './AskMira'
import TimeSlots from './TimeSlots'
import '../BookSession.css'
import './Commerce.css'

/** Asks for a preferred date and time slot (Singapore time). Used when a session is added to the cart. */
export default function ScheduleModal({ title, initial, confirmLabel = 'Confirm', busy = false, error = '', onConfirm, onClose }) {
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
      <div className="modal-content book-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><FaTimes /></button>
        <h3 className="book-title">{title}</h3>
        <p className="book-subtitle">When would you like to meet? Sharan’s team confirms the final time.</p>

        <div className="form-group">
          <label>Preferred date <span className="cm-muted">(within {BOOKING_WINDOW_DAYS} days)</span></label>
          <input type="date" min={min} max={max} value={date} onChange={(e) => pickDate(e.target.value)} />
        </div>

        <TimeSlots label="Preferred time" date={date} time={time} onPick={setTime} />

        {error && <p className="cm-error" role="alert">{error}</p>}
        <button
          type="button" className="btn-primary book-submit" disabled={!date || !time || busy}
          onClick={() => onConfirm({ date, time })}
        >
          <span>{busy ? 'Please wait…' : confirmLabel}</span>
        </button>
        <AskMira where="cart_booking" />
      </div>
    </div>,
    document.body,
  )
}
