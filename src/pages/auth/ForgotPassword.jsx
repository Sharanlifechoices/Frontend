import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { AuthCard, Field, FormError } from '../../components/auth/AuthParts'
import './Auth.css'
import { t } from '../../i18n'

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [email, setEmail] = useState(state?.email || '')
  const [error, setError] = useState('')
  const [noAccount, setNoAccount] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setNoAccount(false)
    setBusy(true)
    try {
      await forgotPassword(email.trim())
      navigate('/reset-password', { state: { email: email.trim().toLowerCase() } })
    } catch (err) {
      setError(err.message)
      setNoAccount(err.status === 404)
      setBusy(false)
    }
  }

  return (
    <AuthCard
      title={t('Forgot your password?')}
      subtitle={t('Enter your email and we will send you a code to set a new one.')}
      footer={<Link to="/login">{t('Back to sign in')}</Link>}
    >
      <form onSubmit={submit} noValidate>
        <Field label={t('Email')}>
          {(id) => <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />}
        </Field>
        <FormError>{error}</FormError>
        {noAccount && <p className="auth-aside"><Link to="/signup" state={{ email: email.trim() }}>{t('Create an account')}</Link></p>}
        <button type="submit" className="btn-primary auth-submit" disabled={busy || !email}>
          <span>{busy ? t('Sending…') : t('Send code')}</span>
        </button>
      </form>
    </AuthCard>
  )
}
