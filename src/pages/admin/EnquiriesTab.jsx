import { useCallback, useState } from 'react'
import { admin } from '../../lib/adminApi'
import { Badge, Status } from './shared'
import { useAdminLoad, when } from './utils'

// Retreat enquiries (the CRM list). Website enquiries arrive by themselves; WhatsApp, email and phone
// enquiries are logged here by hand with "Log an enquiry". Mira and Make.com will later add to the same list.
const PAGE = 50
const STATUSES = ['new', 'replied', 'booked', 'closed']
const TONE = { new: 'warn', replied: 'muted', booked: 'ok', closed: 'bad' }
const ROOM = { twin: 'Twin share', private: 'Private room', unsure: 'Not sure yet' }
const SOURCE = { website: 'Website', whatsapp: 'WhatsApp', email: 'Email', phone: 'Phone', mira: 'Mira', make: 'Make.com', other: 'Other' }
const MANUAL_SOURCES = ['whatsapp', 'email', 'phone', 'other']
const EMPTY = { name: '', email: '', phone: '', country: '', preferred_dates: '', guests: '', room: '', message: '', source: 'whatsapp', admin_notes: '', send_acknowledgement: false }

function whatsappLink(e) {
  const digits = (e.phone || '').replace(/\D/g, '')
  if (!digits) return null
  const text = `Namaste ${(e.name || '').split(' ')[0]}, this is Sharan's team, thank you for your enquiry about the Rishikesh retreat.`
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
}

function mailLink(e) {
  if (!e.email) return null
  return `mailto:${e.email}?subject=${encodeURIComponent('Your retreat enquiry')}`
}

function LogEnquiry({ onSaved, onCancel }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await admin.post('/admin/retreat-enquiries', { ...form, guests: Number(form.guests) || null, email: form.email.trim() || null })
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="ad-panel" onSubmit={save}>
      <h3>Log an enquiry</h3>
      <p className="ad-muted">For someone who asked on WhatsApp, by email or by phone. Name plus an email or phone is enough.</p>
      <div className="ad-two-col">
        <input className="ad-input" placeholder="Name *" value={form.name} onChange={set('name')} maxLength={120} required />
        <select className="ad-input" value={form.source} onChange={set('source')}>
          {MANUAL_SOURCES.map((s) => <option key={s} value={s}>Came by {SOURCE[s]}</option>)}
        </select>
        <input className="ad-input" type="email" placeholder="Email" value={form.email} onChange={set('email')} maxLength={200} />
        <input className="ad-input" placeholder="Phone / WhatsApp" value={form.phone} onChange={set('phone')} maxLength={40} />
        <input className="ad-input" placeholder="Country" value={form.country} onChange={set('country')} maxLength={80} />
        <input className="ad-input" placeholder="Preferred dates" value={form.preferred_dates} onChange={set('preferred_dates')} maxLength={120} />
        <input className="ad-input" type="number" min={1} max={50} placeholder="People" value={form.guests} onChange={set('guests')} />
        <select className="ad-input" value={form.room} onChange={set('room')}>
          <option value="">Room: not said</option>
          {Object.entries(ROOM).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <textarea className="ad-input" rows={3} placeholder="What they asked" value={form.message} onChange={set('message')} maxLength={3000} />
      <textarea className="ad-input" rows={2} placeholder="Private notes (only the team sees these)" value={form.admin_notes} onChange={set('admin_notes')} maxLength={5000} />
      <label className="ad-check">
        <input type="checkbox" checked={form.send_acknowledgement} onChange={set('send_acknowledgement')} disabled={!form.email.trim()} />
        Email them our standard thank-you (needs an email)
      </label>
      {error && <p className="ad-error" role="alert">{error}</p>}
      <div className="ad-toolbar">
        <button className="ad-btn ad-btn--primary" disabled={busy || !form.name.trim() || (!form.email.trim() && !form.phone.trim())}>{busy ? 'Saving…' : 'Save enquiry'}</button>
        <button type="button" className="ad-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

function EnquiryCard({ e, onChanged, onError }) {
  const [notes, setNotes] = useState(e.admin_notes || '')
  const [saving, setSaving] = useState(false)
  const dirty = notes !== (e.admin_notes || '')

  const patch = async (body) => {
    onError('')
    setSaving(true)
    try {
      await admin.patch(`/admin/retreat-enquiries/${e.id}`, body)
      onChanged()
    } catch (err) {
      onError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const details = [
    e.preferred_dates && `When: ${e.preferred_dates}`,
    e.guests && `${e.guests} ${e.guests === 1 ? 'person' : 'people'}`,
    ROOM[e.room],
    e.country,
  ].filter(Boolean)

  return (
    <article className="ad-card">
      <div className="ad-card-top">
        <strong>{e.name}</strong>
        <Badge tone={TONE[e.status]}>{e.status}</Badge>
      </div>
      <p className="ad-muted">{e.email}{e.email && e.phone ? ' · ' : ''}{e.phone}</p>
      {details.length > 0 && <p>{details.join(' · ')}</p>}
      {e.message && <p style={{ whiteSpace: 'pre-wrap' }}>“{e.message}”</p>}
      <p className="ad-muted">
        {SOURCE[e.source] || e.source} · {when(e.created_at)}
        {e.marketing_consent ? ' · wants news' : ''}
        {e.source === 'website' && !e.acknowledged_at ? ' · thank-you email not confirmed' : ''}
      </p>
      {e.status_changed_by && e.status !== 'new' && <p className="ad-muted">Marked {e.status} by {e.status_changed_by} {when(e.status_changed_at)}</p>}
      <textarea className="ad-input" rows={2} placeholder="Private notes" value={notes} onChange={(ev) => setNotes(ev.target.value)} maxLength={5000} />
      <div className="ad-card-actions">
        {dirty && <button className="ad-btn ad-btn--primary" disabled={saving} onClick={() => patch({ admin_notes: notes })}>Save notes</button>}
        {STATUSES.filter((s) => s !== e.status).map((s) => (
          <button key={s} className="ad-btn" disabled={saving} onClick={() => patch({ status: s })}>Mark {s}</button>
        ))}
      </div>
      <div className="ad-card-actions">
        {mailLink(e) && <a className="ad-btn" href={mailLink(e)}>Email</a>}
        {whatsappLink(e) && <a className="ad-btn" href={whatsappLink(e)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
      </div>
    </article>
  )
}

export default function EnquiriesTab() {
  const [status, setStatus] = useState('new')
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [pages, setPages] = useState(1)
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  const loader = useCallback(
    () => admin.get(`/admin/retreat-enquiries?limit=${PAGE * pages}${status ? `&status=${status}` : ''}${search ? `&q=${encodeURIComponent(search)}` : ''}`),
    [status, search, pages],
  )
  const { data, loading, error: loadError, reload } = useAdminLoad(loader)
  const counts = data?.counts

  return (
    <div className="ad-section">
      <div className="ad-toolbar">
        {[...STATUSES, ''].map((s) => (
          <button key={s || 'all'} className={`ad-btn ${status === s ? 'ad-btn--primary' : ''}`} onClick={() => { setStatus(s); setPages(1) }}>
            {s ? `${s[0].toUpperCase()}${s.slice(1)}` : 'All'}
            {counts && s ? ` (${counts[s]})` : ''}
          </button>
        ))}
        <form className="ad-toolbar ad-grow" onSubmit={(ev) => { ev.preventDefault(); setSearch(q.trim()); setPages(1) }}>
          <input className="ad-input ad-grow" placeholder="Search name, email, phone, country" value={q} onChange={(ev) => setQ(ev.target.value)} />
          <button className="ad-btn">Search</button>
        </form>
        {!adding && <button className="ad-btn ad-btn--primary" onClick={() => setAdding(true)}>+ Log an enquiry</button>}
      </div>

      {adding && <LogEnquiry onCancel={() => setAdding(false)} onSaved={() => { setAdding(false); setStatus(''); setPages(1); reload() }} />}
      {error && <p className="ad-error" role="alert">{error}</p>}

      <Status loading={loading && pages === 1} error={loadError}>
        {data && (data.enquiries.length === 0 ? <p className="ad-muted ad-center">No enquiries here yet.</p> : (
          <div className="ad-cards">
            {data.enquiries.map((e) => <EnquiryCard key={`${e.id}-${e.updated_at || ''}`} e={e} onChanged={reload} onError={setError} />)}
          </div>
        ))}
      </Status>
      {data && data.enquiries.length < data.total && (
        <div className="ad-center"><button className="ad-btn" onClick={() => setPages((p) => p + 1)}>Load more</button></div>
      )}
    </div>
  )
}
