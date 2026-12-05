// Website languages. English is the source text; every other language lives at its own address
// (/zh/..., /ja/..., /es/..., later /ru) and is chosen once per page load from the first part of the path.
//
// How text is translated: wrap the English words in t('...'). The English sentence itself is the key,
// so anything not (yet) in a language's dictionary simply shows in English. Dictionaries are loaded
// before the app renders (see main.jsx), so t() is a plain function that works anywhere.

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
