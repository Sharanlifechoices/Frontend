// Website languages. English is the source text; every other language lives at its own address
// (/zh/..., /ja/..., /es/..., later /ru) and is chosen once per page load from the first part of the path.
//
// How text is translated: wrap the English words in t('...'). The English sentence itself is the key,
// so anything not (yet) in a language's dictionary simply shows in English. Dictionaries are loaded
// before the app renders (see main.jsx), so t() is a plain function that works anywhere.

import { createElement, Fragment } from 'react'

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', html: 'en' },
  { code: 'zh', label: '简体中文', short: '中文', html: 'zh-Hans' },
  { code: 'ja', label: '日本語', short: '日本語', html: 'ja' },
  { code: 'es', label: 'Español', short: 'ES', html: 'es' },
]

const PREFIXED = LANGUAGES.filter((l) => l.code !== 'en').map((l) => l.code)
const STORAGE_KEY = 'lc_lang'

function langFromPath(pathname) {
  const first = pathname.split('/')[1]
  return PREFIXED.includes(first) ? first : 'en'
}

/** The language of this page load ('en', 'zh', 'ja' or 'es'). */
export const LANG = typeof window === 'undefined' ? 'en' : langFromPath(window.location.pathname)
/** React Router basename: '' for English, '/zh' for Chinese. */
export const BASENAME = LANG === 'en' ? '' : `/${LANG}`
export const CURRENT = LANGUAGES.find((l) => l.code === LANG)

let dict = null

/** Loads this page's dictionary (nothing to load for English). Call before the first render. */
export async function loadLanguage() {
  if (LANG === 'zh') dict = (await import('./zh.js')).default
  else if (LANG === 'ja') dict = (await import('./ja.js')).default
  else if (LANG === 'es') dict = (await import('./es.js')).default
}

const norm = (s) => String(s).replace(/\s+/g, ' ').trim()

/**
 * Translate an English string. `vars` fills {name} placeholders:
 * t('View Book {n}', { n: 3 }). Unknown strings come back in English.
 */
export function t(english, vars) {
  if (english == null || english === '') return english
  const key = norm(english)
  let out = (dict && dict[key]) || key
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m))
  return out
}

/** Like t(), for a sentence holding a link or bold text: tNodes('Sent to {email}.', { email: <strong>…</strong> }). */
export function tNodes(english, nodes) {
  return t(english).split(/(\{\w+\})/).map((part, i) => createElement(Fragment, { key: i }, nodes[part.slice(1, -1)] ?? part))
}

// Messages the server writes with a changing part. Everything else it says is looked up as it is.
const SERVER_PATTERNS = [
  [/^Please wait (?<n>\d+)s before requesting another code\.$/, 'Please wait {n}s before requesting another code.'],
  [/^That time on (?<day>\S+) is no longer available\. Please pick another\.$/, 'That time on {day} is no longer available. Please pick another.'],
  [/^Sessions can be booked up to (?<n>\d+) days ahead$/, 'Sessions can be booked up to {n} days ahead'],
  [/^Choose a date within the next (?<n>\d+) days$/, 'Choose a date within the next {n} days'],
  [/^value is not a valid email address/, 'Enter a valid email address.'],
]

/** A message from the server (always English) in this page's language. */
export function tServer(message) {
  if (!dict || typeof message !== 'string') return message
  for (const [pattern, english] of SERVER_PATTERNS) {
    const m = pattern.exec(message)
    if (m) return t(english, m.groups)
  }
  const list = /^Password must have: (.+)$/.exec(message)
  if (list) return t('Password must have: {rules}', { rules: list[1].split('; ').map((r) => t(r)).join(' · ') })
  if (dict[norm(message)]) return t(message)
  const item = /^(.+?): (.+)$/.exec(message) // "Numerology Session: The preferred date cannot be in the past"
  return item && dict[norm(item[2])] ? `${t(item[1])}: ${t(item[2])}` : message
}

/** The locale for dates: British English as before, otherwise the page's language. */
export const DATE_LOCALE = LANG === 'en' ? 'en-GB' : CURRENT.html

/** Full address of `path` (an English path such as /retreats) in language `code`. */
export function pathIn(code, path = '/') {
  if (code === 'en') return path || '/'
  return path === '/' ? `/${code}` : `/${code}${path}`
}

export function savedLanguage() {
  try { return localStorage.getItem(STORAGE_KEY) } catch { return null }
}

/** Switch language: remember the choice and reload the same page at the other language's address. */
export function switchLanguage(code, path) {
  try { localStorage.setItem(STORAGE_KEY, code) } catch { /* private mode: choice is not remembered */ }
  if (code === LANG) return
  window.location.assign(pathIn(code, path) + window.location.search + window.location.hash)
}
