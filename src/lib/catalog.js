import { api } from './api'
import { LANG, t } from '../i18n'

// The catalog is small and public, so it is fetched once per page load and shared.
let pending = null

export function getCatalog() {
  if (!pending) {
    pending = api.get('/catalog', { auth: false })
      .then(({ items }) => ({ items, byId: Object.fromEntries(items.map((i) => [i.id, i])) }))
      .catch((err) => {
        pending = null // let the next caller retry
        throw err
      })
  }
  return pending
}

// The server catalog id for a display entry from booksData (`book-<id>`) or coursesData (explicit `catalogId`).
export const catalogIdFor = (product) => product.catalogId ?? `book-${product.id}`

// The languages a book or course file really comes in, from the server catalog. English only until the
// backend says otherwise, so the shop never promises a translation that a buyer could not download.
export const languagesOf = (item) => item?.languages ?? ['en']

/** The one sentence at the top of a page that sells several books. */
export function languageNote(catalog, englishOnly = 'These books are written in English.') {
  const translated = catalog?.items.some((i) => languagesOf(i).length > 1)
  if (translated) return t('Each book shows the languages its PDF comes in.')
  return LANG === 'en' ? null : t(englishOnly)
}
