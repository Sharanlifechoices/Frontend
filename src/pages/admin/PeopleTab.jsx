import { useCallback, useEffect, useRef, useState } from 'react'
import { admin } from '../../lib/adminApi'
import { niceDate } from '../../lib/dates'
import { formatMoney } from '../../lib/money'
import FollowUp from './FollowUp'
import { Badge, NumberTag, Status } from './shared'
import { CHANNEL, STEPS, STEP_TONE, capital, whatsappLink } from './leads'
import { useAdminLoad, useLastData, when } from './utils'

// People: one card per person. The backend joins accounts, Contact Us leads, free reading and tarot leads,
// retreat enquiries and orders by email. Notes and steps are saved on the original lead or enquiry.
const PAGE = 50
const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

const plural = (n, one, many) => (n ? `${n} ${n === 1 ? one : many}` : '')
const summary = (p) => [
  p.account && 'account',
  plural(p.counts.leads, 'lead', 'leads'),
  plural(p.counts.enquiries, 'retreat enquiry', 'retreat enquiries'),
  plural(p.counts.orders, 'purchase', 'purchases'),
].filter(Boolean).join(' · ')

function PersonCard({ personKey, onClose, onChanged }) {
  const loader = useCallback(() => admin.get(`/admin/people/card?key=${encodeURIComponent(personKey)}`), [personKey])
  const { data: fresh, loading, error: loadError, reload } = useAdminLoad(loader)
  const data = useLastData(fresh)
  const [error, setError] = useState('')
  const p = data?.person
  const panel = useRef(null)
  const ready = Boolean(data)
  // A row further down the list opens its card at the top, so bring the card into view.
  useEffect(() => { if (ready) panel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [ready])
  const changed = () => { reload(); onChanged() }

  return (
    <div className="ad-panel ad-person" ref={panel}>
      <button type="button" className="ad-link ad-right" onClick={onClose}>Close ✕</button>
      <Status loading={loading && !data} error={loadError}>
        {p && (
          <>
            <h3><NumberTag number={p.number} /> {p.name || p.email || 'No name'}</h3>
            <p className="ad-muted">
              {[p.email, p.phone, p.country, p.dob && `born ${niceDate(p.dob)}`].filter(Boolean).join(' · ')}
            </p>
            <p>
              {p.status && <Badge tone={STEP_TONE[p.status]}>{p.status}</Badge>}{' '}
              {p.waiting && <Badge tone="bad">waiting since {when(p.waiting_since)}</Badge>}{' '}
              {p.unsubscribed && <Badge tone="bad">no newsletters</Badge>}
            </p>
            <p className="ad-muted">
              First seen {when(p.first_seen)}{p.channel ? ` · came from ${CHANNEL[p.channel] || p.channel}` : ''}
              {p.spent.length > 0 && ` · spent ${p.spent.map((s) => formatMoney(s.minor, s.currency)).join(' + ')}`}
            </p>
            {p.other_numbers.length > 0 && (
              <p className="ad-muted">This email also gave birth dates for number {p.other_numbers.join(' and ')}, perhaps for family.</p>
            )}
            <div className="ad-card-actions">
              {p.email && <a className="ad-btn" href={`mailto:${p.email}`}>Email</a>}
              {whatsappLink(p.phone) && <a className="ad-btn" href={whatsappLink(p.phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            </div>
            {error && <p className="ad-error" role="alert">{error}</p>}
            <h4>Their story</h4>
            <ol className="ad-timeline">
              {data.timeline.map((e, i) => (
                <li key={e.id || `${e.type}-${i}`} className={`ad-tl ad-tl--${e.type}`}>
                  <div className="ad-card-top">
                    <strong>{e.title}{e.minor !== undefined && ` ${formatMoney(e.minor, e.currency)}`}</strong>
                    {e.status && <Badge tone={STEP_TONE[e.status]}>{e.status}</Badge>}
                  </div>
                  <span className="ad-muted">
                    {when(e.at)}
                    {e.number && e.number !== p.number ? ` · for a number ${e.number}` : ''}
                    {e.waiting ? ' · waiting more than 24 hours' : ''}
                    {e.status && e.status !== 'new' && e.status_changed_by ? ` · marked by ${e.status_changed_by}` : ''}
                  </span>
                  {e.detail && <p style={{ whiteSpace: 'pre-wrap' }}>{e.detail}</p>}
                  {e.status && <FollowUp key={`${e.id}-${e.status}-${e.admin_notes}`} kind={e.type} id={e.id} step={e.status} notes={e.admin_notes} onChanged={changed} onError={setError} />}
                </li>
              ))}
            </ol>
          </>
        )}
      </Status>
    </div>
  )
}

export default function PeopleTab() {
  const [status, setStatus] = useState('')
  const [number, setNumber] = useState(null)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [pages, setPages] = useState(1)
  const [selected, setSelected] = useState(null)

  const loader = useCallback(() => {
    const query = new URLSearchParams({ limit: Math.min(PAGE * pages, 500) })
    if (status) query.set('status', status)
    if (number) query.set('number', number)
    if (search) query.set('q', search)
    return admin.get(`/admin/people?${query}`)
  }, [status, number, search, pages])
  const { data: fresh, loading, error, reload } = useAdminLoad(loader)
  const data = useLastData(fresh)
  const counts = data?.counts

  const filters = [['', 'Everyone', 'all'], ['waiting', 'Waiting over 24 h', 'waiting'], ...STEPS.map((s) => [s, capital(s), s])]
  return (
    <div className="ad-section">
      <div className="ad-toolbar">
        {filters.map(([id, label, key]) => (
          <button type="button" key={key} className={`ad-btn ${status === id ? 'ad-btn--primary' : ''}`} onClick={() => { setStatus(id); setPages(1) }}>
            {label}{counts ? ` (${counts.status[key]})` : ''}
          </button>
        ))}
        <form className="ad-toolbar ad-grow" onSubmit={(ev) => { ev.preventDefault(); setSearch(q.trim()); setPages(1) }}>
          <input className="ad-input ad-grow" placeholder="Search name, email, phone, country" value={q} onChange={(ev) => setQ(ev.target.value)} />
          <button className="ad-btn">Search</button>
        </form>
      </div>
      <div className="ad-toolbar" role="group" aria-label="Filter by number">
        <span className="ad-muted">Number</span>
        <button type="button" className={`ad-btn ad-btn--small ${number ? '' : 'ad-btn--primary'}`} onClick={() => { setNumber(null); setPages(1) }}>All</button>
        {NUMBERS.map((n) => (
          <button type="button" key={n} className={`ad-btn ad-btn--small ${number === n ? 'ad-btn--primary' : ''}`} onClick={() => { setNumber(n); setPages(1) }}>
            {n}{counts ? <span className="ad-muted">({counts.number[n]})</span> : ''}
          </button>
        ))}
      </div>

      <div className={selected ? 'ad-split ad-split--card' : ''}>
        <Status loading={loading && !data} error={error}>
          {data && (data.people.length === 0 ? <p className="ad-muted ad-center">Nobody here.</p> : (
            <div className="ad-people">
              {data.people.map((p) => (
                <button type="button" key={p.key} className={`ad-person-row ${selected === p.key ? 'is-open' : ''}`} onClick={() => setSelected(p.key)}>
                  <span className="ad-number-slot">{p.number ? <NumberTag number={p.number} /> : <span className="ad-number ad-number--none" title="No date of birth yet">?</span>}</span>
                  <span className="ad-person-who">
                    <strong>{p.name || p.email || p.phone}</strong>
                    <span className="ad-muted">{p.email || p.phone}</span>
                    <span className="ad-muted">{summary(p)}</span>
                  </span>
                  <span className="ad-person-state">
                    {p.waiting && <Badge tone="bad">waiting</Badge>}
                    {p.status && <Badge tone={STEP_TONE[p.status]}>{p.status}</Badge>}
                    <span className="ad-muted">{when(p.last_seen).split(',')[0]}</span>
                  </span>
                </button>
              ))}
            </div>
          ))}
        </Status>
        {selected && <PersonCard key={selected} personKey={selected} onClose={() => setSelected(null)} onChanged={reload} />}
      </div>
      {data && data.people.length < data.total && data.people.length < 500 && (
        <div className="ad-center"><button type="button" className="ad-btn" onClick={() => setPages((n) => n + 1)}>Load more</button></div>
      )}
    </div>
  )
}
