import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'

const PILL = {
  border: 0, borderRadius: 22, padding: '8px 14px', fontFamily: 'var(--font-body, sans-serif)', fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.2, color: '#1a1240',
  background: '#f2b93b', boxShadow: '0 4px 14px rgba(0,0,0,.45)', cursor: 'pointer',
}
const CORNER = { position: 'absolute', top: 12, right: 12, zIndex: 2 }
// On a phone the "Tap for sound" button is wide and tall, so nobody misses it
const PHONE_BAR = { left: 12, padding: '15px 14px', borderRadius: 30, fontSize: '1.15rem', fontWeight: 700 }

// A video that starts by itself when the page opens (Sharan, 2026-12-29: "all our videos should turn on like
// this"). It tries with sound; browsers often refuse sound until the visitor touches the page, so then it plays
// muted with a "Tap for sound" button. The player's own controls stay for mute and pause.
// soundOnFirstTap (Sharan, 2026-12-29: "it come on automatically until they press mute"): when the browser
// refused sound, the first tap anywhere on the page turns it on, and a clear Mute button stays on the video.
// Phones (Sharan, 2026-12-31: "on the mobile phone the wiztec video opens on mute"): no phone browser lets a page
// start sound before the first touch, and iPhones send no "click" for a tap on plain words, so touches count too.
export default function AutoVideo({ className, wrapClassName, wrapStyle, soundOnFirstTap = false, ...props }) {
  const ref = useRef(null)
  const box = useRef(null)
  const [phone] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  const [needsSound, setNeedsSound] = useState(false)
  const [muted, setMuted] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = false
    v.play().catch(() => {
      v.muted = true
      setNeedsSound(true)
      v.play().catch(() => {})
    })
  }, [])
  const soundOn = () => {
    const v = ref.current
    if (!v) return
    v.muted = false
    v.play().then(() => setNeedsSound(false)).catch((err) => {
      if (err.name !== 'NotAllowedError') return
      // That touch did not count (a scroll, for example): carry on without sound and wait for the next one
      v.muted = true
      setNeedsSound(true)
      v.play().catch(() => {})
    })
  }
  useEffect(() => {
    if (!soundOnFirstTap || !needsSound) return
    const onTouch = (e) => {
      // A tap on the video itself also sends a click, handled below: acting twice would mute it again
      if (e.type === 'touchend' && box.current?.contains(e.target)) return
      if (navigator.userActivation && !navigator.userActivation.isActive) return
      soundOn()
    }
    const events = ['click', 'touchend', 'keydown']
    events.forEach((e) => window.addEventListener(e, onTouch, true))
    return () => events.forEach((e) => window.removeEventListener(e, onTouch, true))
  }, [soundOnFirstTap, needsSound])
  const toggleMute = () => { ref.current.muted = !ref.current.muted }

  return (
    <div ref={box} className={wrapClassName} style={{ position: 'relative', ...wrapStyle }}>
      <video ref={ref} className={className} autoPlay playsInline controls preload="auto" {...props}
        onVolumeChange={(e) => {
          setMuted(e.currentTarget.muted)
          if (!e.currentTarget.muted) setNeedsSound(false)
        }} />
      {/* Covers the video until the first tap, so a tap on the picture gives sound instead of pausing it */}
      {needsSound && soundOnFirstTap && (
        <div onClick={soundOn} style={{ position: 'absolute', inset: 0, zIndex: 1, cursor: 'pointer' }} />
      )}
      {needsSound && (
        <button type="button" onClick={soundOn} style={{ ...CORNER, ...PILL, ...(phone && PHONE_BAR) }}>🔊 {t('Tap for sound')}</button>
      )}
      {!needsSound && soundOnFirstTap && (
        <button type="button" onClick={toggleMute} style={{ ...CORNER, ...PILL }}>
          {muted ? <>🔊 {t('Sound on')}</> : <>🔇 {t('Mute')}</>}
        </button>
      )}
    </div>
  )
}
