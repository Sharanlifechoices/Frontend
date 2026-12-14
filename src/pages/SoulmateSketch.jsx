import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DateInput } from '../components/auth/AuthParts'
import { soulmateFor } from '../lib/soulmate'
import { api } from '../lib/api'
import { track } from '../lib/analytics'
import { getAttribution } from '../lib/attribution'
import { t } from '../i18n'
import './auth/Auth.css'
import './SoulmateSketch.css'

// Soulmate Sketch (Sharan, 2026-12-14): a free, limited-period lure, like the free reading app.
// The visitor types a first name and birth date; the page draws a pencil "soulmate" face from the numbers
// (lib/soulmate.js). An optional photo of themselves is shown beside it on their own screen only: it is never
// uploaded or saved. To keep the sketch they leave an email with the consent tick, saved as a Contact Us lead
// (form "soulmate_sketch"); the consent wording must match SOULMATE_CONSENT_TEXT and MARKETING_CONSENT_TEXT
// in the backend leads router. Always framed as art for fun and reflection, never a real person.

const CONSENT = 'I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me by email, phone or WhatsApp about my soulmate sketch.'
const MARKETING_CONSENT = 'Also send me occasional news about retreats, books and events. I can unsubscribe at any time.'
const TO = [['man', 'A man'], ['woman', 'A woman'], ['any', 'Surprise me']]
const today = () => new Date().toISOString().slice(0, 10)

async function drawPng(svg, caption, sub) {
  try { await document.fonts?.load('52px Caveat') } catch { /* the fallback font is fine */ }
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(new Blob([svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1520" ')], { type: 'image/svg+xml' }))
    img.onload = () => {
      const W = 1200, H = 1640, c = document.createElement('canvas')
      c.width = W; c.height = H
      const g = c.getContext('2d')
      g.fillStyle = '#f3ede0'; g.fillRect(0, 0, W, H)
      g.drawImage(img, 0, 0, W, 1520)
      g.fillStyle = '#3a3530'; g.textAlign = 'center'
      g.font = '600 52px Caveat, Georgia, serif'; g.fillText(caption, W / 2, 1530)
      g.font = '32px Caveat, Georgia, serif'; g.fillStyle = '#6a6258'; g.fillText(sub, W / 2, 1585)
      g.font = '22px Inter, Arial, sans-serif'; g.fillStyle = '#9a9085'; g.fillText('my-lifechoices.com - an artistic impression for fun and reflection', W / 2, 1625)
      URL.revokeObjectURL(url)
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/png')
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('no image')) }
    img.src = url
  })
}

export default function SoulmateSketch() {
  const [name, setName] = useState('')
  const [dob, setDob] = useState('')
  const [to, setTo] = useState('man')
  const [photo, setPhoto] = useState('')
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [keep, setKeep] = useState({ email: '', phone: '', contact_consent: false, marketing_consent: false, company: '' })
  const [saved, setSaved] = useState('')
  const [busy, setBusy] = useState(false)
  const resultRef = useRef(null)

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo) }, [photo])

  const draw = (e) => {
    e?.preventDefault()
    if (!name.trim()) { setErr(t('Please type your first name.')); return }
    if (!dob) { setErr(t('Please enter your date of birth as DD/MM/YYYY.')); return }
    const r = soulmateFor(dob, to)
    if (!r) { setErr(t('Please enter your date of birth as DD/MM/YYYY.')); return }
    setErr(''); setRes(r); setSaved('')
    track('soulmate_sketch_drawn', { number: r.r, soulmate_number: r.s })
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  const pickPhoto = (e) => {
    const f = e.target.files?.[0]
    if (!f || !f.type.startsWith('image/')) return
    if (photo) URL.revokeObjectURL(photo)
    setPhoto(URL.createObjectURL(f))
  }

  const first = name.trim().split(/\s+/)[0] || ''
  const caption = `${first}'s soulmate`
  const sub = res ? `Number ${res.s} · ${res.planet} · ${res.expr}` : ''

  const save = async (e) => {
    e.preventDefault()
    if (!keep.contact_consent || !keep.email.trim()) return
    setBusy(true)
    api.post('/contact-leads', {
      name: name.trim(), email: keep.email.trim(), phone: keep.phone.trim(), dob, company: keep.company,
      contact_consent: true, marketing_consent: keep.marketing_consent, form: 'soulmate_sketch',
      sketch: { number: res.r, soulmate_number: res.s, drawn_to: to }, attribution: getAttribution(),
    }, { auth: false }).catch(() => {})
    track('generate_lead', { form: 'soulmate_sketch' })
    if (keep.marketing_consent) track('newsletter_signup', { method: 'soulmate_sketch' })
    try {
      const blob = await drawPng(res.svg, caption, sub)
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob); a.download = `soulmate-sketch-${first.toLowerCase() || 'you'}.png`
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      setSaved(t('Your sketch is downloading. Thank you, {name}!', { name: first }))
    } catch {
      setSaved(t('Saved. If the download did not start, press and hold the sketch to save it.'))
    }
    setBusy(false)
  }

  return (
    <div className="sm-page">
      <section className="sm-hero">
        <p className="sm-hand">{t("Baba Ji's pencil, your numbers")}</p>
        <h1>{t('Your Soulmate Sketch')}</h1>
        <p className="sm-lead">{t("Type your first name and birth date. Sharan Ji Baba's NumberSaySo numbers find your soulmate's number and planet, and a pencil sketch appears in the old portrait style.")}</p>
        <p className="sm-limited">{t('Free for a limited period only')}</p>
      </section>

      <section className="sm-wrap">
        <form className="sm-card sm-form" onSubmit={draw} noValidate>
          <div className="auth-field">
            <label htmlFor="sm-name">{t('First name')}</label>
            <input id="sm-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
          </div>
          <div className="auth-field">
            <label htmlFor="sm-dob">{t('Date of birth')}</label>
            <DateInput id="sm-dob" value={dob} onChange={setDob} max={today()} min="1900-01-01" autoComplete="bday" onEnter={draw} />
          </div>
          <div className="auth-field">
            <span className="sm-label">{t('Who are you drawn to?')}</span>
            <div className="sm-seg" role="group" aria-label={t('Who are you drawn to?')}>
              {TO.map(([k, l]) => (
                <button key={k} type="button" aria-pressed={to === k} onClick={() => setTo(k)}>{t(l)}</button>
              ))}
            </div>
          </div>
          <div className="auth-field">
            <label htmlFor="sm-photo">{t('Your photo (optional)')}</label>
            <input id="sm-photo" type="file" accept="image/*" onChange={pickPhoto} />
            <span className="auth-hint">{t('It only shows next to your sketch on this screen. It is never uploaded or saved.')}</span>
          </div>
          {err && <p className="auth-error" role="alert">{err}</p>}
          <button type="submit" className="sm-btn">{t('Draw my soulmate')}</button>
        </form>

        {res && (
          <div className="sm-result" ref={resultRef}>
            <div className="sm-pair">
              {photo && (
                <figure className="sm-you">
                  <img src={photo} alt={t('You')} />
                  <figcaption>{first} · {t('Number')} {res.r} · {res.myPlanet}</figcaption>
                </figure>
              )}
              <figure className="sm-paper" aria-label={t('Pencil sketch of your soulmate')}>
                <div dangerouslySetInnerHTML={{ __html: res.svg }} />
                <figcaption><b>{caption}</b><small>{sub}</small></figcaption>
              </figure>
            </div>

            <div className="sm-card sm-info">
              <div className="sm-nums">
                <div><b>{t('Your number')}</b><span>{res.r}</span><small>{res.myPlanet}</small></div>
                <div><b>{t('Soulmate number')}</b><span>{res.s}</span><small>{res.planet}</small></div>
                <div><b>{t('Together')}</b><span>{res.together}</span><small>{t('Venus, love')}</small></div>
              </div>
              <p className="sm-note">{t('{name}, the numbers sketch a Number {n} soul: {look}. Look for {gift}. With love - Baba Ji', { name: first, n: res.s, look: t(res.face.look), gift: t(res.face.gift) })}</p>
              <p className="sm-fine">{t('An artistic impression for fun and reflection. It does not predict or show a real person.')}</p>

              {saved ? <p className="sm-saved" role="status">{saved}</p> : (
                <form className="sm-keep" onSubmit={save}>
                  <h2>{t('Keep your sketch')}</h2>
                  <div className="auth-field">
                    <label htmlFor="sm-email">{t('Email')}</label>
                    <input id="sm-email" type="email" required maxLength={200} value={keep.email} onChange={(e) => setKeep({ ...keep, email: e.target.value })} autoComplete="email" />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="sm-phone">{t('WhatsApp (optional)')}</label>
                    <input id="sm-phone" type="tel" maxLength={40} value={keep.phone} onChange={(e) => setKeep({ ...keep, phone: e.target.value })} autoComplete="tel" />
                  </div>
                  <input className="sm-hp" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={keep.company} onChange={(e) => setKeep({ ...keep, company: e.target.value })} />
                  <label className="sm-check">
                    <input type="checkbox" required checked={keep.contact_consent} onChange={(e) => setKeep({ ...keep, contact_consent: e.target.checked })} />
                    <span>{t(CONSENT)} *</span>
                  </label>
                  <label className="sm-check">
                    <input type="checkbox" checked={keep.marketing_consent} onChange={(e) => setKeep({ ...keep, marketing_consent: e.target.checked })} />
                    <span>{t(MARKETING_CONSENT)}</span>
                  </label>
                  <button type="submit" className="sm-btn" disabled={busy || !keep.contact_consent || !keep.email.trim()}>{t('Download my sketch')}</button>
                </form>
              )}

              <div className="sm-more">
                <Link to="/free-reading">{t('Get your free NumberSaySo reading')}</Link>
                <Link to="/books/love">{t("The Old Fart's Guide to Love by Numbers")}</Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
