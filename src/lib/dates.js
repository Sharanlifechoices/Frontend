import { DATE_LOCALE, t } from '../i18n'

// Booking dates are Singapore dates (the server validates against Asia/Singapore).
export function sgtToday() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' }) // YYYY-MM-DD
}

export function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export const BOOKING_WINDOW_DAYS = 30

// Typed date of birth: keep the digits, insert slashes as DD/MM/YYYY. A pasted ISO date (1990-07-12) is converted.
export function formatDobText(raw) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim())
  const digits = iso ? `${iso[3]}${iso[2]}${iso[1]}` : raw.replace(/\D/g, '').slice(0, 8)
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('/')
}

// 'DD/MM/YYYY' -> 'YYYY-MM-DD', or '' unless it is a complete, real calendar date.
export function parseDobText(text) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!m) return ''
  const [, dd, mm, yyyy] = m
  const d = new Date(Date.UTC(+yyyy, +mm - 1, +dd))
  if (d.getUTCFullYear() !== +yyyy || d.getUTCMonth() !== +mm - 1 || d.getUTCDate() !== +dd) return ''
  return `${yyyy}-${mm}-${dd}`
}

export function isoToDobText(iso) {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : ''
}

export function niceDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(DATE_LOCALE, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

// Browsers still report these cities by their old names.
const RENAMED_TZ = {
  'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Rangoon': 'Asia/Yangon', 'Asia/Saigon': 'Asia/Ho_Chi_Minh',
}

/** The visitor's own time zone, e.g. 'Europe/London' ('' if the browser will not say). */
export const VISITOR_TZ = (() => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
    return RENAMED_TZ[tz] || tz
  } catch { return '' }
})()

/**
 * A Singapore slot ('2027-01-05', '1:00 AM') on another clock: { day: 'Mon 4 Jan', time: '5:00 PM', city: 'London' }.
 * Null when the time zone is unknown or its clock matches Singapore's.
 */
export function localSlot(iso, slot, tz = VISITOR_TZ, locale = DATE_LOCALE) {
  const m = /^(\d+):(\d\d) (AM|PM)$/.exec(slot || '')
  if (!iso || !m || !tz) return null
  const hour = (m[1] % 12) + (m[3] === 'PM' ? 12 : 0)
  const at = new Date(`${iso}T${String(hour).padStart(2, '0')}:${m[2]}:00+08:00`)
  try {
    const clock = (timeZone) => at.toLocaleString('en-US', { timeZone })
    if (clock(tz) === clock('Asia/Singapore')) return null
    return {
      day: at.toLocaleDateString(locale, { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' }),
      time: at.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }),
      city: tz.split('/').pop().replace(/_/g, ' '),
    }
  } catch { return null }
}

/** 'Tue, 5 Jan 2027, 1:00 AM Singapore time (your time: Mon 4 Jan, 5:00 PM)' */
export function sessionTime(iso, slot) {
  const mine = localSlot(iso, slot)
  return t('{day}, {time} Singapore time', { day: niceDate(iso), time: slot })
    + (mine ? ` ${t('(your time: {day}, {time})', mine)}` : '')
}
