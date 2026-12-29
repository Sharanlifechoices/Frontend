// Meta (Facebook / Instagram) Pixel: tells Meta which ad visitors started a reading, left their details or paid.
//
// - The ID is public by design (DEFAULT_PIXEL_ID below). VITE_META_PIXEL_ID overrides it; set to "off" nothing loads,
//   no question is asked and the cookie banner reads as before.
// - Even then the script loads only after the visitor says yes to advertising cookies (lc_ads_consent).
// - Meta gets the event name, page address, amount and an event id. Never a name, email, phone, birth date, karmic
//   number, item title or form text. Meta's own automatic button and form tracking is switched off, and pages whose
//   address could say something personal (book pages carry a number, account pages, admin) never send anything.
// - Leads and purchases are also sent by the server (backend app/core/meta_events.py) with the same event id, so Meta
//   counts the pair once.
import { BASENAME } from '../i18n'

const DEFAULT_PIXEL_ID = '2312656502615811' // dataset "My LifeChoices website"
const RAW_ID = (import.meta.env.VITE_META_PIXEL_ID ?? DEFAULT_PIXEL_ID).trim()
export const META_PIXEL_ID = /^\d{5,20}$/.test(RAW_ID) ? RAW_ID : ''

const CHOICE_KEY = 'lc_ads_consent' // 'granted' | 'denied'
const SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js'
const PAGES = [
  '/', '/free-reading', '/free-tarot', '/numerology', '/tarot', '/calculator', '/books', '/shop', '/retreats',
  '/chakra-reading', '/meditation-breathwork', '/about', '/gallery', '/cart',
]
const COOKIES = ['_fbp', '_fbc']

const landing = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search)
const CLICK_ID = /^[\w-]{1,500}$/.test(landing.get('fbclid') || '') ? landing.get('fbclid') : ''
const LANDED_AT = Date.now()

let loaded = false

/** True when this visit came from a Facebook or Instagram link or ad. */
export const cameFromMeta = Boolean(CLICK_ID) || /^(facebook|instagram|fb|ig|meta)$/i.test(landing.get('utm_source') || '')

export function getAdsChoice() {
  try {
    const v = localStorage.getItem(CHOICE_KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

const allowed = () => Boolean(META_PIXEL_ID) && getAdsChoice() === 'granted'

function listed(pathname) {
  const path = BASENAME && pathname.startsWith(BASENAME) ? pathname.slice(BASENAME.length) : pathname
  return PAGES.includes(path.replace(/\/+$/, '') || '/')
}

// The Pixel also reports the page that opened this one, so a reload from an unlisted page of ours sends nothing.
function pageAllowed() {
  const { origin, pathname } = window.location
  const from = document.referrer
  if (from.startsWith(`${origin}/`) && !listed(new URL(from).pathname.replace(/^\/(zh|ja|es)(?=\/|$)/, ''))) return false
  return listed(pathname)
}

function load() {
  if (loaded) return
  loaded = true
  if (!window.fbq) {
    const q = function fbq() {
      if (q.callMethod) q.callMethod.apply(q, arguments)
      else q.queue.push(arguments)
    }
    q.push = q
    q.loaded = true
    q.version = '2.0'
    q.queue = []
    q.disablePushState = true // we send page views ourselves, so blocked pages stay out
    window.fbq = q
    window._fbq = q
    const s = document.createElement('script')
    s.async = true
    s.src = SCRIPT_URL
    document.head.appendChild(s)
  }
  window.fbq('set', 'autoConfig', false, META_PIXEL_ID)
  window.fbq('init', META_PIXEL_ID)
}

function send(kind, name, params, eventId) {
  if (!allowed() || !pageAllowed()) return
  try {
    load()
    window.fbq(kind, name, params, eventId ? { eventID: eventId } : undefined)
  } catch { /* tracking must never break the site */ }
}

let lastPage = ''
/** One page view per page; called on every route change and right after a yes. */
export function metaPageView() {
  if (!allowed() || lastPage === window.location.pathname) return
  lastPage = window.location.pathname
  send('track', 'PageView', {})
}

export function setAdsChoice(value) {
  try { localStorage.setItem(CHOICE_KEY, value) } catch { /* private mode: treated as no */ }
  if (value === 'granted') {
    if (loaded) window.fbq('consent', 'grant')
    metaPageView()
    return
  }
  if (loaded) window.fbq('consent', 'revoke')
  lastPage = ''
  const host = window.location.hostname
  const domains = ['', ...host.split('.').map((_, i, parts) => `; domain=.${parts.slice(i).join('.')}`)]
  for (const name of COOKIES) for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`
}

const cookie = (name) => document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) || ''

function newEventId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`
}

/** What the server needs to report the same event, or undefined (left out of the JSON) without a yes. */
export function metaContext(eventId) {
  if (!allowed()) return undefined
  const fbc = cookie('_fbc') || (CLICK_ID ? `fb.1.${LANDED_AT}.${CLICK_ID}` : '')
  return { event_id: eventId || newEventId(), fbp: cookie('_fbp'), fbc }
}

const money = (minor, currency) => ({ value: Math.round(Number(minor) || 0) / 100, currency: currency || 'SGD' })

export const metaReadingStart = () => send('trackCustom', 'ReadingStart', {})
/** Pass the context that went to the server, so both sides share one event id. */
export const metaLead = (context) => { if (context) send('track', 'Lead', {}, context.event_id) }
export const metaAddToCart = (item) => send('track', 'AddToCart', money(item.price_minor, item.currency))
export const metaCheckout = (minor, currency) => send('track', 'InitiateCheckout', money(minor, currency))
export const metaPurchase = (order) => send('track', 'Purchase', money(order.total_minor, order.currency), String(order.id))
