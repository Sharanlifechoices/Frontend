// Admin: sends translated books and courses straight from the browser to the private book storage. The backend
// (admin sign-in required) hands out a one-time address per file; the file itself never passes through it.
import { admin } from './adminApi'

export const BOOK_LANGUAGES = [
  { code: 'zh', label: 'Chinese' },
  { code: 'ja', label: 'Japanese' },
  { code: 'es', label: 'Spanish' },
]

const MAX_BYTES = 50 * 1024 * 1024 // the storage plan's limit per file
// "book-ayurveda.zh.zip"; browsers add " (1)" to a second download of the same file
const NAME = /^([a-z0-9-]+)\.(zh|ja|es)(?: ?\(\d+\))?\.(pdf|zip)$/i

/** What a file is for, read from its name; null when the name does not say. */
export function targetOf(fileName) {
  const m = NAME.exec(fileName)
  return m && { item_id: m[1].toLowerCase(), lang: m[2].toLowerCase(), ext: m[3].toLowerCase() }
}

/** Refuses a file that is not what its ending says, so a broken download never reaches a buyer. */
async function check(file, ext) {
  if (file.size > MAX_BYTES) throw new Error('is over 50 MB')
  const head = String.fromCharCode(...new Uint8Array(await file.slice(0, 4).arrayBuffer()))
  if (!head.startsWith(ext === 'pdf' ? '%PDF' : 'PK')) throw new Error(`is not a real ${ext.toUpperCase()} file`)
}

export async function uploadTranslation(file, target) {
  await check(file, target.ext)
  const { upload_url: url } = await admin.post('/admin/translations/upload-url', target)
  const form = new FormData()
  form.append('cacheControl', '3600')
  form.append('', file)
  const res = await fetch(url, { method: 'PUT', body: form })
  if (!res.ok) throw new Error(`did not arrive (${res.status})`)
}
