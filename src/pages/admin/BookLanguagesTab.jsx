import { useCallback, useState } from 'react'
import { admin } from '../../lib/adminApi'
import { BOOK_LANGUAGES, targetOf, uploadTranslation } from '../../lib/bookLanguages'
import { Badge, Status } from './shared'
import { useAdminLoad, when } from './utils'

// Which books and courses buyers can download in Chinese, Japanese and Spanish. Files named like
// "book-ayurveda.zh.zip" find their own place, so many can be added at once.
export default function BookLanguagesTab() {
  const loader = useCallback(() => admin.get('/admin/translations'), [])
  const { data, loading, error, reload } = useAdminLoad(loader)
  const [busy, setBusy] = useState('')
  const [notes, setNotes] = useState([])
  const [over, setOver] = useState(false)

  const send = async (files) => {
    if (busy || !data || !files.length) return
    const known = new Set(data.items.map((i) => i.id))
    const jobs = files.map((file) => ({ file, target: targetOf(file.name) }))
    const ready = jobs.filter((j) => j.target && known.has(j.target.item_id))
    const out = jobs.filter((j) => !ready.includes(j)).map((j) => `✗ ${j.file.name}: I can't tell which book this is. Use the files Claude prepared, with their names unchanged.`)
    setNotes(out)
    if (!ready.length) return
    if (!window.confirm(`Put ${ready.length} file${ready.length === 1 ? '' : 's'} on sale? Buyers can download ${ready.length === 1 ? 'it' : 'them'} straight away.`)) return
    for (const [n, { file, target }] of ready.entries()) {
      setBusy(`Sending ${n + 1} of ${ready.length}: ${file.name}`)
      try {
        await uploadTranslation(file, target)
        out.push(`✓ ${file.name} is on sale`)
      } catch (e) {
        out.push(`✗ ${file.name} ${e.message}`)
      }
      setNotes([...out])
    }
    setBusy('')
    reload()
  }

  const withdraw = async (item, lang) => {
    if (!window.confirm(`Stop offering "${item.title} - ${item.subtitle}" in ${lang.label}? The file is kept, but buyers can no longer download it.`)) return
    try {
      await admin.delete(`/admin/translations/${item.id}/${lang.code}`)
      setNotes([`✓ ${item.title} is no longer offered in ${lang.label}`])
    } catch (e) {
      setNotes([`✗ ${e.message}`])
    }
    reload()
  }

  return (
    <div className="ad-section">
      <div
        className={`ad-panel ad-drop${over ? ' over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); send([...e.dataTransfer.files]) }}
      >
        <h3>🌏 Books in other languages</h3>
        <p className="ad-muted">Drop the finished files here, or choose them. A buyer pays once and picks a language when downloading. Adding a corrected file replaces the old one for everyone, including past buyers.</p>
        <div>
          <label className={`ad-btn ad-btn--primary${busy || !data ? ' ad-btn--off' : ''}`}>
            {busy ? 'Sending…' : 'Choose files'}
            <input type="file" multiple accept=".pdf,.zip" className="ad-file" disabled={Boolean(busy) || !data}
              onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; send(files) }} />
          </label>
        </div>
        <div role="status">
          {busy && <p className="ad-muted">{busy}</p>}
          {notes.map((n) => <p key={n} className={n.startsWith('✗') ? 'ad-error' : 'ad-muted'}>{n}</p>)}
        </div>
      </div>

      <Status loading={loading} error={error}>
        {data && (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead><tr><th>Book or course</th><th>English</th>{BOOK_LANGUAGES.map((l) => <th key={l.code}>{l.label}</th>)}</tr></thead>
              <tbody>
                {data.items.map((i) => (
                  <tr key={i.id}>
                    <td><strong>{i.title}</strong><br /><span className="ad-muted">{i.subtitle}</span></td>
                    <td><Badge tone="ok">On sale</Badge></td>
                    {BOOK_LANGUAGES.map((l) => (
                      <td key={l.code}>
                        {i.files[l.code] ? (
                          <>
                            <Badge tone="ok">On sale</Badge><br />
                            <span className="ad-muted">{when(i.files[l.code].uploaded_at)}</span><br />
                            <button type="button" className="ad-link" disabled={Boolean(busy)} onClick={() => withdraw(i, l)}>Stop offering</button>
                          </>
                        ) : <span className="ad-muted">Not yet</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Status>
    </div>
  )
}
