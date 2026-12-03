// Where a visitor first came from, for the admin Insights tab ("Instagram", "Google", a campaign link...).
// On the first page view we keep the utm_* tags, the referring site's host (no path) and the landing path
// (no query) in localStorage for 90 days, and send them only with a form the person submits themselves
// (sign-up, retreat enquiry, Contact Us, checkout). Nothing personal is stored or sent here.
const KEY = 'lc_first_touch'
const MAX_AGE_DAYS = 90

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    const age = (Date.now() - new Date(data.first_seen).getTime()) / 86400000
    return age >= 0 && age <= MAX_AGE_DAYS ? data : null
  } catch {
    return null
  }
}

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return ''
  }
}

const clip = (v, n = 120) => String(v || '').slice(0, n)

// Call once on start-up. A later visit with new utm tags (a new campaign) replaces an older, untagged first visit.
export function captureFirstTouch() {
  if (typeof window === 'undefined' || window.location.pathname === '/secretadmin') return
  const params = new URLSearchParams(window.location.search)
  const tagged = ['utm_source', 'utm_medium', 'utm_campaign'].some((k) => params.get(k))
  const existing = read()
  if (existing && !(tagged && !existing.source)) return
  const referrer = hostOf(document.referrer)
  const ownSite = referrer === window.location.hostname || referrer.endsWith('my-lifechoices.com')
  const data = {
    source: clip(params.get('utm_source') || (params.get('fbclid') ? 'facebook' : '') || (params.get('gclid') ? 'google' : '')),
    medium: clip(params.get('utm_medium')),
    campaign: clip(params.get('utm_campaign')),
    content: clip(params.get('utm_content')),
    referrer: ownSite ? '' : referrer,
    landing: clip(window.location.pathname),
    first_seen: new Date().toISOString(),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* private mode: nothing is kept, forms simply send no source */
  }
}

// The stored first visit, or undefined (so JSON bodies simply leave it out).
export function getAttribution() {
  const data = read()
  if (!data) return undefined
  const out = {}
  for (const k of ['source', 'medium', 'campaign', 'content', 'referrer', 'landing', 'first_seen']) if (data[k]) out[k] = data[k]
  return Object.keys(out).length ? out : undefined
}
