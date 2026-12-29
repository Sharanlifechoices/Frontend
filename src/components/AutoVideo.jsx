import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'

// A video that starts by itself when the page opens (Sharan, 2026-12-29: "all our videos should turn on like
// this"). It tries with sound; browsers often refuse sound until the visitor touches the page, so then it plays
// muted with a "Tap for sound" button. The player's own controls stay for mute and pause.
export default function AutoVideo({ className, wrapClassName, wrapStyle, ...props }) {
  const ref = useRef(null)
  const [needsSound, setNeedsSound] = useState(false)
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
    setNeedsSound(false)
    v.play().catch(() => {})
  }
  return (
    <div className={wrapClassName} style={{ position: 'relative', ...wrapStyle }}>
      <video ref={ref} className={className} autoPlay playsInline controls preload="auto" {...props}
        onVolumeChange={(e) => { if (!e.currentTarget.muted) setNeedsSound(false) }} />
      {needsSound && (
        <button type="button" onClick={soundOn} style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, border: 0, borderRadius: 22,
          padding: '8px 14px', font: '600 0.9rem var(--font-body, sans-serif)', color: '#1a1240', background: '#f2b93b',
          boxShadow: '0 4px 14px rgba(0,0,0,.45)', cursor: 'pointer' }}>🔊 {t('Tap for sound')}</button>
      )}
    </div>
  )
}
