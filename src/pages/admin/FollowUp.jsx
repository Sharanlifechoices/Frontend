import { useState } from 'react'
import { admin } from '../../lib/adminApi'
import { STEPS, toEnquiryStatus } from './leads'

// Private notes and the four follow-up steps for one lead or retreat enquiry. Used by every list that shows
// leads, so they all work the same way. `kind` is 'lead' or 'enquiry'; `step` is the current step.
export default function FollowUp({ kind, id, step, notes: saved = '', onChanged, onError }) {
  const [notes, setNotes] = useState(saved)
  const [saving, setSaving] = useState(false)

  const patch = async (body) => {
    onError('')
    setSaving(true)
    try {
      await admin.patch(`/admin/${kind === 'enquiry' ? 'retreat-enquiries' : 'contact-leads'}/${id}`, body)
      onChanged()
    } catch (err) {
      onError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Changing the step also saves notes that were typed but not saved yet, because the list reloads.
  const move = (s) => patch({ status: kind === 'enquiry' ? toEnquiryStatus(s) : s, ...(notes !== saved ? { admin_notes: notes } : {}) })

  return (
    <>
      <textarea className="ad-input" rows={2} placeholder="Private notes" aria-label="Private notes" value={notes} onChange={(ev) => setNotes(ev.target.value)} maxLength={5000} />
      <div className="ad-card-actions">
        {notes !== saved && <button type="button" className="ad-btn ad-btn--primary" disabled={saving} onClick={() => patch({ admin_notes: notes })}>Save notes</button>}
        {STEPS.filter((s) => s !== step).map((s) => (
          <button type="button" key={s} className="ad-btn" disabled={saving} onClick={() => move(s)}>Mark {s}</button>
        ))}
      </div>
    </>
  )
}
