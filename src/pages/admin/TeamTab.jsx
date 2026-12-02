import { useCallback, useState } from 'react'
import { admin } from '../../lib/adminApi'
import { Badge, Status } from './shared'
import { useAdminLoad, when } from './utils'

// Who can open the admin panel. Owners add and remove people; each person signs in with their own
// website account plus an emailed code. While switching over, the old shared password can add the first owner.
export default function TeamTab() {
  const loader = useCallback(() => Promise.all([admin.get('/admin/team'), admin.get('/admin/me')]), [])
  const { data, loading, error, reload } = useAdminLoad(loader)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('admin')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const add = async (e, asRole) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const m = await admin.post('/admin/team', { email: email.trim(), role: asRole })
      setMessage(asRole === 'owner' && data[1].via === 'shared'
        ? `Done: ${m.email} is now the owner. Next: click Logout (top right), then sign in with that email and its website password.`
        : `${m.email} can now sign in to the admin panel as ${m.role}. Tell them to use their own website email and password.`)
      setEmail('')
      reload()
    } catch (err) {
      setMessage(err.message)
    }
    setBusy(false)
  }

  const remove = async (m) => {
    if (!window.confirm(`Remove admin access for ${m.email}? Their website account stays.`)) return
    setMessage('')
    try {
      await admin.delete(`/admin/team/${m.user_id}`)
      setMessage(`${m.email} can no longer open the admin panel.`)
      reload()
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="ad-stack">
      <Status loading={loading} error={error}>
        {data && (() => {
          const [team, me] = data
          const shared = me.via === 'shared'
          return (
            <>
              <div className="ad-panel">
                <h3>🔑 Admin sign-in</h3>
                {team.shared_password_active
                  ? <p className="ad-muted"><Badge tone="warn">switching over</Badge> The old shared password still opens this panel. It switches off by itself the first time an owner signs in with their own account and emailed code.</p>
                  : <p className="ad-muted"><Badge tone="ok">personal sign-in only</Badge> Everyone signs in with their own website email, password and an emailed code. The old shared password no longer works.</p>}

                {shared && team.needs_first_owner && (
                  <form className="ad-stack" onSubmit={(e) => add(e, 'owner')}>
                    <h4>Step 1: make your own account the owner</h4>
                    <p className="ad-muted">Type the email you use to sign in on the website (it must already have a website account).</p>
                    <div className="ad-toolbar">
                      <input className="ad-input ad-grow" type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                      <button className="ad-btn ad-btn--primary" type="submit" disabled={busy || !email.trim()}>{busy ? 'Saving…' : 'Make me the owner'}</button>
                    </div>
                  </form>
                )}
                {shared && !team.needs_first_owner && (
                  <p className="ad-muted">Step 2: click <strong>Logout</strong> (top right), then sign in with the owner's website email and password.</p>
                )}
              </div>

              <div className="ad-panel">
                <h3>People with admin access</h3>
                {team.members.length === 0
                  ? <p className="ad-muted">Nobody yet.</p>
                  : (
                    <div className="ad-table-wrap">
                      <table className="ad-table">
                        <thead><tr><th>Email</th><th>Role</th><th>Added</th><th>First sign-in</th><th /></tr></thead>
                        <tbody>
                          {team.members.map((m) => (
                            <tr key={m.user_id}>
                              <td>{m.email}{m.email === me.email ? ' (you)' : ''}</td>
                              <td><Badge tone={m.role === 'owner' ? 'ok' : 'muted'}>{m.role}</Badge></td>
                              <td>{when(m.added_at)}</td>
                              <td>{m.verified_at ? when(m.verified_at) : 'not yet'}</td>
                              <td>{team.can_manage && m.user_id !== me.user_id && m.email !== me.email && (
                                <button className="ad-btn ad-btn--danger" type="button" onClick={() => remove(m)}>Remove</button>
                              )}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                {team.can_manage && (
                  <form className="ad-stack" onSubmit={(e) => add(e, role)}>
                    <h4>Add someone</h4>
                    <p className="ad-muted">They need a website account first (they can sign up on the website). An <strong>admin</strong> can use every tab but cannot change the team or an owner's account.</p>
                    <div className="ad-toolbar">
                      <input className="ad-input ad-grow" type="email" placeholder="their@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                      <select className="ad-input" value={role} onChange={(e) => setRole(e.target.value)}>
                        <option value="admin">admin</option>
                        <option value="owner">owner</option>
                      </select>
                      <button className="ad-btn ad-btn--primary" type="submit" disabled={busy || !email.trim()}>{busy ? 'Adding…' : 'Add'}</button>
                    </div>
                  </form>
                )}
                {!team.can_manage && !shared && <p className="ad-muted">Only an owner can add or remove people.</p>}
              </div>
              {message && <p className="ad-muted" role="status">{message}</p>}
            </>
          )
        })()}
      </Status>
    </div>
  )
}
