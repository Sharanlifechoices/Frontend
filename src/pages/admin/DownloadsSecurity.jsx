import { useCallback, useState } from 'react'
import { admin } from '../../lib/adminApi'
import { useAdminLoad } from './utils'

// Shows whether any paid book/course file can still be downloaded from a public address, and offers
// one button that moves them all behind the private, expiring download links (backend does the work).
export default function DownloadsSecurity() {
  const loader = useCallback(() => admin.get('/admin/downloads/status'), [])
  const { data, error, reload } = useAdminLoad(loader)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')

  const secure = async () => {
    setBusy(true)
    setResult('')
    try {
      const r = await admin.post('/admin/downloads/secure')
      if (r.failed.length) {
        setResult(`Moved ${r.moved.length}. ${r.failed.length} could not be moved yet (${r.failed.map((f) => f.id).join(', ')}); they still sell normally. Please tell Claude.`)
      } else {
        setResult(`Done. ${r.moved.length + r.already_private.length} paid files are now private${r.bucket_private ? '' : ', but storage could not be locked yet. Please tell Claude'}.`)
      }
    } catch (e) {
      setResult(`Could not finish: ${e.message}`)
    }
    setBusy(false)
    if (reload) reload()
  }

  if (error || !data) return null
  const exposed = data.exposed.length
  return (
    <div className="ad-panel">
      <h3>🔒 Book downloads</h3>
      {exposed === 0
        ? <p className="ad-muted">All {data.total} paid files are private. Buyers get their own expiring links.</p>
        : <p className="ad-muted">{exposed} of {data.total} paid files can still be downloaded from a public address.</p>}
      {exposed > 0 && (
        <div>
          <button className="ad-btn ad-btn--primary" type="button" onClick={secure} disabled={busy}>
            {busy ? 'Securing… (about a minute)' : 'Secure book downloads'}
          </button>
        </div>
      )}
      {result && <p className="ad-muted" role="status">{result}</p>}
    </div>
  )
}
