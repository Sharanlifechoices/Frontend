// Visitor tracking with Google Analytics 4 (GA4), plus the visitor's cookie choice.
//
// - Does nothing at all until a Measurement ID is set (DEFAULT_GA_ID below, or VITE_GA_ID on Vercel).
//   The ID ("G-...") is public by design: it appears in every page that uses GA, so it is fine in the bundle.
// - Uses Google Consent Mode. In the EU/EEA, UK and Switzerland no analytics cookie is set until the
//   visitor presses Accept. Elsewhere analytics cookies are on by default and "No thanks" turns them off.
//   Advertising storage is always off: we do not run ads from the site yet.
// - "No thanks" stops GA completely for that browser (nothing is sent).
// - Page views come from GA itself (initial load and route changes). The admin panel is never tracked.
// - Never pass names, emails, phone numbers or dates of birth to track().

const DEFAULT_GA_ID = 'G-FHEZTZTMKN'
export const GA_ID = (import.meta.env.VITE_GA_ID || DEFAULT_GA_ID).trim()

const CHOICE_KEY = 'lc_analytics_consent' // 'granted' | 'denied'

// EU/EEA, UK and Switzerland: ask first.
const ASK_FIRST_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
  'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]

let started = false
let paused = false
const listeners = new Set()

export function getChoice() {
  try {
    const v = localStorage.getItem(CHOICE_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

function saveChoice(value) {
  try { localStorage.setItem(CHOICE_KEY, value) } catch { /* private mode: the banner shows again next visit */ }
}

function gtag() {
  // GA's loader expects the real `arguments` object, not an array.
  window.dataLayer.push(arguments)
}

function setDisabled(disabled) {
  if (GA_ID) window[`ga-disable-${GA_ID}`] = disabled
}

/** Loads GA once, unless the visitor said no or this is the admin panel. */
export function startAnalytics() {
  if (!GA_ID || started || paused || getChoice() === 'denied') return
  started = true
  window.dataLayer = window.dataLayer || []
  window.gtag = gtag
  gtag('consent', 'default', {
    analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  })
  gtag('consent', 'default', { analytics_storage: 'denied', region: ASK_FIRST_REGIONS, wait_for_update: 500 })
  if (getChoice() === 'granted') gtag('consent', 'update', { analytics_storage: 'granted' })
  gtag('js', new Date())
  gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`
  document.head.appendChild(s)
}

/** The admin panel switches tracking off while it is open. */
export function pauseAnalytics(value) {
  paused = value
  setDisabled(value || getChoice() === 'denied')
}

export function setChoice(value) {
  saveChoice(value)
  if (value === 'granted') {
    setDisabled(paused)
    startAnalytics()
    if (started) gtag('consent', 'update', { analytics_storage: 'granted' })
  } else if (started) {
    gtag('consent', 'update', { analytics_storage: 'denied' })
    setDisabled(true)
  }
  listeners.forEach((fn) => fn())
}

/** Lets the footer's "Cookie settings" link bring the banner back. */
export function reopenCookieChoice() {
  listeners.forEach((fn) => fn(true))
}

export function onChoiceChange(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Sends one event. Safe to call anywhere: it does nothing when tracking is off. */
export function track(name, params = {}) {
  if (!started || paused || getChoice() === 'denied') return
  try { gtag('event', name, params) } catch { /* tracking must never break the site */ }
}

// GA4 e-commerce helpers. Prices are in minor units (cents) on our side.
const toValue = (minor) => Math.round(Number(minor) || 0) / 100
const toItem = (i) => ({
  item_id: i.item_id ?? i.id,
  item_name: i.title,
  item_category: i.type,
  price: i.price_minor != null ? toValue(i.price_minor) : undefined,
  quantity: 1,
})

export function trackAddToCart(item) {
  track('add_to_cart', {
    currency: item.currency || 'SGD', value: toValue(item.price_minor), items: [toItem(item)],
  })
}

export function trackBeginCheckout(items, totalMinor, currency) {
  track('begin_checkout', { currency: currency || 'SGD', value: toValue(totalMinor), items: items.map(toItem) })
}

export function trackPurchase({ order, items, totalMinor, currency }) {
  track('purchase', {
    transaction_id: order?.id ? String(order.id) : undefined,
    currency: order?.currency || currency || 'SGD',
    value: toValue(order?.total_minor ?? totalMinor),
    items: (order?.items || items || []).map(toItem),
  })
}
