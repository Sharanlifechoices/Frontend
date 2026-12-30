import './AdminTabs.css'

export function Status({ loading, error, children }) {
  if (loading) return <p className="ad-muted ad-center">Loading…</p>
  if (error) return <p className="ad-error" role="alert">{error}</p>
  return children
}

export function Badge({ tone = 'muted', children }) {
  return <span className={`ad-badge ad-badge--${tone}`}>{children}</span>
}

/** The person's NumberSaySo number, 1-9 (from their date of birth). Nothing when we do not know it. */
export function NumberTag({ number }) {
  return number ? <span className={`ad-number ad-number--${number}`} title={`Number ${number}, from the date of birth`}>{number}</span> : null
}
