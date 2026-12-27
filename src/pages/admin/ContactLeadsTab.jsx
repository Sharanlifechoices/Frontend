import { useCallback, useState } from 'react'
import { admin } from '../../lib/adminApi'
import { Badge, Status } from './shared'
import { useAdminLoad, when } from './utils'

// Contact Us leads: people who used the floating Contact Us button (name, email, date of birth), and people who
// used the free NumberSaySo reading app (logo, /free-reading) and ticked its consent box. The website saves them
// here and then opens WhatsApp, so they are never lost even if the WhatsApp message is not sent.
const PAGE = 50
const STATUSES = ['new', 'replied', 'customer', 'closed']
const TONE = { new: 'warn', replied: 'muted', customer: 'ok', closed: 'bad' }
const CHANNEL = { instagram: 'Instagram', facebook: 'Facebook', google: 'Google', youtube: 'YouTube', whatsapp: 'WhatsApp', email: 'Email', ai: 'AI assistant', search: 'Search engine', direct: 'Typed in', website: 'Our website', other: 'Other link' }

const FORM = { contact_us: 'Contact Us form', numbersayso_app: 'Free reading app (NumberSaySo)', wiztec: 'WizTec page (business enquiry)', tarot_app: 'Tarot with Baba Ji game (Free Vedic Tarot)', soulmate_sketch: 'Soulmate Sketch page' }

const dob = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')

function whatsappLink(l) {
  const digits = (l.phone || '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : null
}

function LeadCard({ l, onChanged, onError }) {
  const [notes, setNotes] = useState(l.admin_notes || '')
  const [saving, setSaving] = useState(false)
  const dirty = notes !== (l.admin_notes || '')

  const patch = async (body) => {
    onError('')
    setSaving(true)
    try {
      await admin.patch(`/admin/contact-leads/${l.id}`, body)
      onChanged()
    } catch (err) {
      onError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="ad-card">
      <div className="ad-card-top">
        <strong>{l.name}</strong>
        <Badge tone={TONE[l.status]}>{l.status}</Badge>
      </div>
      <p className="ad-muted">{l.email}{l.phone ? ` · ${l.phone}` : ''}</p>
      {l.dob && <p>Born {dob(l.dob)}</p>}
      <p className="ad-muted">
        {FORM[l.form] || FORM.contact_us} · {when(l.created_at)}
        {l.channel ? ` · came from ${CHANNEL[l.channel] || l.channel}` : ''}
        {l.marketing_consent ? ' · wants news' : ''}
      </p>
      <textarea className="ad-input" rows={2} placeholder="Private notes" value={notes} onChange={(ev) => setNotes(ev.target.value)} maxLength={5000} />
      <div className="ad-card-actions">
        {dirty && <button className="ad-btn ad-btn--primary" disabled={saving} onClick={() => patch({ admin_notes: notes })}>Save notes</button>}
        {STATUSES.filter((s) => s !== l.status).map((s) => (
          <button key={s} className="ad-btn" disabled={saving} onClick={() => patch({ status: s })}>Mark {s}</button>
        ))}
      </div>
      <div className="ad-card-actions">
        {l.email && <a className="ad-btn" href={`mailto:${l.email}`}>Email</a>}
        {whatsappLink(l) && <a className="ad-btn" href={whatsappLink(l)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
      </div>
    </article>
  )
}

export default function ContactLeadsTab() {
  const [status, setStatus] = useState('new')
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [pages, setPages] = useState(1)
  const [error, setError] = useState('')

  const loader = useCallback(
    () => admin.get(`/admin/contact-leads?limit=${PAGE * pages}${status ? `&status=${status}` : ''}${search ? `&q=${encodeURIComponent(search)}` : ''}`),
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
          <input className="ad-input ad-grow" placeholder="Search name, email, phone" value={q} onChange={(ev) => setQ(ev.target.value)} />
          <button className="ad-btn">Search</button>
        </form>
      </div>
      {error && <p className="ad-error" role="alert">{error}</p>}
      <Status loading={loading && pages === 1} error={loadError}>
        {data && (data.leads.length === 0 ? <p className="ad-muted ad-center">No Contact Us leads here yet.</p> : (
          <div className="ad-cards">
            {data.leads.map((l) => <LeadCard key={`${l.id}-${l.updated_at || ''}`} l={l} onChanged={reload} onError={setError} />)}
          </div>
        ))}
      </Status>
      {data && data.leads.length < data.total && (
        <div className="ad-center"><button className="ad-btn" onClick={() => setPages((p) => p + 1)}>Load more</button></div>
      )}
    </div>
  )
}
