// Admin calls: same client as the public site, plus the admin credential.
// Normal: a personal admin token (X-Admin-Token) from the email + password + emailed-code sign-in.
// Switch-over only: the old shared secret (X-Admin-Secret), until the owner has signed in personally.
// Both live in sessionStorage only (cleared when the tab closes) and are dropped when the backend refuses them.
import { api, ApiError } from './api'

const TOKEN_KEY = 'lc_admin_token'
const SECRET_KEY = 'lc_admin_secret'
let onDenied = () => {}

const read = (key) => { try { return sessionStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { sessionStorage.setItem(key, value) } catch { /* private mode */ } }
const drop = (key) => { try { sessionStorage.removeItem(key) } catch { /* ignore */ } }

export const adminSession = {
  has() { return Boolean(read(TOKEN_KEY) || read(SECRET_KEY)) },
  setToken(token) { drop(SECRET_KEY); write(TOKEN_KEY, token) },
  setSecret(secret) { drop(TOKEN_KEY); write(SECRET_KEY, secret) },
  clear() { drop(TOKEN_KEY); drop(SECRET_KEY) },
  onDenied(fn) { onDenied = fn },
}

function headers() {
  const token = read(TOKEN_KEY)
  return token ? { 'X-Admin-Token': token } : { 'X-Admin-Secret': read(SECRET_KEY) || '' }
}

async function call(method, path, body) {
  const opts = { auth: false, headers: headers() }
  try {
    return method === 'get' || method === 'delete' ? await api[method](path, opts) : await api[method](path, body, opts)
  } catch (err) {
    // "Forbidden" means the sign-in itself was refused (expired, removed, retired). Other 403s, such as
    // "Only an owner can do this.", are ordinary messages and keep the person signed in.
    if (err instanceof ApiError && err.status === 403 && err.detail === 'Forbidden') {
      adminSession.clear()
      onDenied()
    }
    throw err
  }
}

export const admin = {
  get: (path) => call('get', path),
  post: (path, body) => call('post', path, body),
  put: (path, body) => call('put', path, body),
  patch: (path, body) => call('patch', path, body),
  delete: (path) => call('delete', path),
}

// The sign-in steps themselves need no credential.
export const adminLogin = {
  status: () => api.get('/admin-login/status', { auth: false }),
  start: (email, password) => api.post('/admin-login/start', { email, password }, { auth: false }),
  verify: (challenge, code) => api.post('/admin-login/verify', { challenge, code }, { auth: false }),
}
