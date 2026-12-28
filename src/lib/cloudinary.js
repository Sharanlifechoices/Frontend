// Admin pictures are uploaded straight from the browser to Cloudinary; the backend only stores the URL.
// Signed only (Sharan, 2026-12-23, security fixes): the backend (admin sign-in required) hands out a
// short-lived signature for each upload, so no public "unsigned" preset is needed or named in this bundle.
// The Cloudinary keys must be set on the backend (CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET on Render);
// without them uploads stop with a clear message instead of falling back to an open preset.
import { admin } from './adminApi'

const CLOUD = 'dbb5nj0ht'

export async function uploadImage(file) {
  const s = await admin.post('/admin/uploads/signature', {})
  if (!s?.enabled) throw new Error('Image uploads are not switched on yet: the Cloudinary keys are missing on the server.')
  const form = new FormData()
  for (const k of ['api_key', 'timestamp', 'folder', 'signature']) form.append(k, String(s[k]))
  form.append('file', file)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${s.cloud_name || CLOUD}/image/upload`, { method: 'POST', body: form })
  const data = await res.json().catch(() => ({}))
  if (!data.secure_url) throw new Error(data.error?.message || 'Upload failed')
  return data.secure_url
}
