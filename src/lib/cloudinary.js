// Admin pictures are uploaded straight from the browser to Cloudinary; the backend only stores the URL.
// Signed first: the backend (admin sign-in required) hands out a short-lived signature, so the public
// "unsigned" preset can be switched off in Cloudinary. Until the Cloudinary keys are set on the backend it
// answers {enabled: false} and the old unsigned preset is used, so nothing breaks in between.
import { admin } from './adminApi'

const CLOUD = 'dbb5nj0ht'
const PRESET = 'ml_default'

async function signedForm() {
  try {
    const s = await admin.post('/admin/uploads/signature', {})
    if (!s?.enabled) return null
    const form = new FormData()
    for (const k of ['api_key', 'timestamp', 'folder', 'signature']) form.append(k, String(s[k]))
    return { form, cloud: s.cloud_name || CLOUD }
  } catch {
    return null
  }
}

export async function uploadImage(file) {
  const signed = await signedForm()
  const form = signed ? signed.form : new FormData()
  if (!signed) form.append('upload_preset', PRESET)
  form.append('file', file)
  const res = await fetch(`https://api.cloudinary.com/v1_1/${signed ? signed.cloud : CLOUD}/image/upload`, { method: 'POST', body: form })
  const data = await res.json().catch(() => ({}))
  if (!data.secure_url) throw new Error(data.error?.message || 'Upload failed')
  return data.secure_url
}
