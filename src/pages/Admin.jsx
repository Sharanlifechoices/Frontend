import { Suspense, lazy, useEffect, useState } from 'react'
import { admin, adminLogin, adminSession } from '../lib/adminApi'
import './Admin.css'
import './admin/AdminTabs.css'
import './admin/Pastel.css'

// Admin panel. Sign-in: website email + password, then a 6-digit code emailed to that address; the backend
// returns a personal admin token (sent as X-Admin-Token) and checks the person's role on every call.
// During the switch-over the old shared secret is still offered, until the owner has signed in personally.
// Reached only via the /secretadmin pathname check in App.jsx (no navbar/footer chrome).
const InsightsTab = lazy(() => import('./admin/InsightsTab'))
const ContactLeadsTab = lazy(() => import('./admin/ContactLeadsTab'))
const PeopleTab = lazy(() => import('./admin/PeopleTab'))
const AvailabilityTab = lazy(() => import('./admin/AvailabilityTab'))
const BookingsTab = lazy(() => import('./admin/BookingsTab'))
const EnquiriesTab = lazy(() => import('./admin/EnquiriesTab'))
const PurchasesTab = lazy(() => import('./admin/PurchasesTab'))
const BookLanguagesTab = lazy(() => import('./admin/BookLanguagesTab'))
const UsersTab = lazy(() => import('./admin/UsersTab'))
const GalleryTab = lazy(() => import('./admin/GalleryTab'))
const NewsletterTab = lazy(() => import('./admin/NewsletterTab'))
const TeamTab = lazy(() => import('./admin/TeamTab'))

const TABS = [
  { id: 'insights', label: '📊 Insights' },
  { id: 'people', label: '🧭 People' },
  { id: 'availability', label: '📅 Availability' },
  { id: 'bookings', label: '📋 Bookings' },
  { id: 'enquiries', label: '📨 Retreat enquiries' },
  { id: 'leads', label: '💬 Contact Us leads' },
  { id: 'purchases', label: '🧾 Purchases' },
  { id: 'languages', label: '🌏 Book languages' },
  { id: 'users', label: '👥 Users' },
  { id: 'gallery', label: '🖼️ Gallery' },
  { id: 'retreats', label: '🏔️ Retreat photos' },
  { id: 'newsletter', label: '✉️ Newsletter' },
  { id: 'team', label: '🔑 Team' },
]

const tooMany = (err) => (err.status === 429 ? 'Too many attempts. Please wait 15 minutes and try again.' : err.message)

function Login({ onSuccess }) {
  const [step, setStep] = useState('password') // password -> code; or 'shared' for the old shared password
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [secret, setSecret] = useState('')
  const [challenge, setChallenge] = useState(null)
  const [sharedActive, setSharedActive] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    adminLogin.status().then((s) => setSharedActive(Boolean(s.shared_password_active))).catch(() => {})
  }, [])

  const run = async (work) => {
    setBusy(true)
    setError('')
    try {
      await work()
    } catch (err) {
      setError(tooMany(err))
    }
    setBusy(false)
  }

  const sendCode = (e) => {
    e.preventDefault()
    run(async () => {
      const r = await adminLogin.start(email.trim(), password)
      setPassword('')
      setChallenge(r)
      setCode('')
      setStep('code')
    })
  }

  const checkCode = (e) => {
    e.preventDefault()
    run(async () => {
      const r = await adminLogin.verify(challenge.challenge, code.trim())
      adminSession.setToken(r.token)
      onSuccess()
    })
  }

  const useShared = (e) => {
    e.preventDefault()
    run(async () => {
      adminSession.setSecret(secret.trim())
      try {
        await admin.get('/admin/me') // any admin call proves the secret
        onSuccess()
      } catch (err) {
        adminSession.clear()
        if (err.status === 403) throw new Error('Incorrect shared password, or it has been switched off.')
        throw err
      }
    })
  }

  return (
    <div className="admin-login-screen">
      <div className="admin-login-card">
        <div className="admin-lock-icon">🔐</div>
        <h2 className="admin-login-title">Admin Panel</h2>
        <p className="admin-login-sub">My LifeChoices - Sharan</p>

        {step === 'password' && (
          <form onSubmit={sendCode}>
            <p className="admin-login-help">Sign in with your website email and password. We will email you a code.</p>
            <input type="email" className="admin-pin-input admin-text-input" placeholder="Email" value={email}
              onChange={(e) => { setEmail(e.target.value); setError('') }} autoComplete="username" autoFocus />
            <input type="password" className="admin-pin-input admin-text-input" placeholder="Password" value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }} autoComplete="current-password" />
            {error && <p className="pin-error">{error}</p>}
            <button className="admin-primary-btn" type="submit" disabled={busy || !email.trim() || !password}>{busy ? 'Checking…' : 'Email me a code'}</button>
            <p className="admin-login-help"><a href="/forgot-password">Forgot your password?</a></p>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={checkCode}>
            <p className="admin-login-help">We sent a 6-digit code to <strong>{challenge.sent_to}</strong>. It works for 10 minutes. Check Spam if you do not see it.</p>
            <input inputMode="numeric" pattern="[0-9]*" maxLength={6} className={`admin-pin-input ${error ? 'error' : ''}`} placeholder="6-digit code"
              value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setError('') }} autoComplete="one-time-code" autoFocus />
            {error && <p className="pin-error">{error}</p>}
            <button className="admin-primary-btn" type="submit" disabled={busy || code.length !== 6}>{busy ? 'Checking…' : 'Enter Panel'}</button>
            <button className="admin-link-btn" type="button" onClick={() => { setStep('password'); setError('') }}>Start again</button>
          </form>
        )}

        {step === 'shared' && (
          <form onSubmit={useShared}>
            <p className="admin-login-help">The old shared password works only until the owner has signed in with their own account.</p>
            <input type="password" className={`admin-pin-input ${error ? 'error' : ''}`} placeholder="Shared admin password"
              value={secret} onChange={(e) => { setSecret(e.target.value); setError('') }} autoComplete="off" autoFocus />
            {error && <p className="pin-error">{error}</p>}
            <button className="admin-primary-btn" type="submit" disabled={busy || !secret.trim()}>{busy ? 'Checking…' : 'Enter Panel'}</button>
            <button className="admin-link-btn" type="button" onClick={() => { setStep('password'); setError('') }}>Back to personal sign-in</button>
          </form>
        )}

        {step === 'password' && sharedActive && (
          <button className="admin-link-btn" type="button" onClick={() => { setStep('shared'); setError('') }}>Use the old shared password instead</button>
        )}
      </div>
    </div>
  )
}

// The analytics and customer tabs have their own light look (admin/Pastel.css); the rest stay dark.
const PASTEL = ['insights', 'people']

export default function Admin() {
  const [authed, setAuthed] = useState(() => adminSession.has())
  // ?tab=enquiries (used by the "new retreat enquiry" email) opens that tab after sign-in.
  const [tab, setTab] = useState(() => {
    const wanted = new URLSearchParams(window.location.search).get('tab')
    return TABS.some((t) => t.id === wanted) ? wanted : 'insights'
  })
  const [me, setMe] = useState(null)

  useEffect(() => {
    adminSession.onDenied(() => { setAuthed(false); setMe(null) }) // a refused sign-in drops us back to the login screen
  }, [])

  useEffect(() => {
    if (authed) admin.get('/admin/me').then(setMe).catch(() => {})
  }, [authed])

  const logout = () => {
    adminSession.clear()
    setAuthed(false)
    setMe(null)
  }

  if (!authed) return <Login onSuccess={() => setAuthed(true)} />

  return (
    <div className={`admin-panel ${PASTEL.includes(tab) ? 'admin-pastel' : ''}`}>
      <header className="admin-header">
        <div>
          <span className="admin-brand">My LifeChoices</span>
          <span className="admin-header-sep">|</span>
          <span className="admin-header-label">Admin Panel</span>
        </div>
        <div className="admin-header-right">
          {me && <span className="admin-header-who">{me.via === 'shared' ? 'Shared password' : `${me.email} · ${me.role}`}</span>}
          <button className="admin-logout-btn" onClick={logout}>Logout</button>
        </div>
      </header>

      {me?.via === 'shared' && me.shared_password_active && (
        <div className="admin-notice">
          You are using the old shared password. Open the <button className="ad-link" type="button" onClick={() => setTab('team')}>🔑 Team</button> tab
          to switch to your own sign-in. The shared password stops working after that.
        </div>
      )}

      <div className="admin-tabs-bar">
        {TABS.map((t) => (
          <button key={t.id} className={`admin-tab-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div className="admin-content">
        <Suspense fallback={<p className="ad-muted ad-center">Loading…</p>}>
          {tab === 'insights' && <InsightsTab openTab={setTab} />}
          {tab === 'people' && <PeopleTab />}
          {tab === 'leads' && <ContactLeadsTab />}
          {tab === 'availability' && <AvailabilityTab />}
          {tab === 'bookings' && <BookingsTab />}
          {tab === 'enquiries' && <EnquiriesTab />}
          {tab === 'purchases' && <PurchasesTab />}
          {tab === 'languages' && <BookLanguagesTab />}
          {tab === 'users' && <UsersTab />}
          {tab === 'gallery' && <GalleryTab key="gallery" kind="gallery" />}
          {tab === 'retreats' && <GalleryTab key="retreat" kind="retreat" />}
          {tab === 'newsletter' && <NewsletterTab />}
          {tab === 'team' && <TeamTab />}
        </Suspense>
      </div>
    </div>
  )
}
