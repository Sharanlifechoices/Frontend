import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { HiOutlineGlobeAlt } from 'react-icons/hi'
import { CURRENT, LANG, LANGUAGES, switchLanguage, t } from '../../i18n'
import './Language.css'

/** The language button in the navbar: shows the current language and lists the others. */
export default function LanguageSwitcher() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const box = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div className="lang-switch" ref={box}>
      <button
        type="button"
        className={`lang-switch-btn${open ? ' open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('Language')}
        title={t('Language')}
        onClick={() => setOpen((o) => !o)}
      >
        <HiOutlineGlobeAlt aria-hidden="true" />
        <span>{CURRENT.short}</span>
      </button>
      {open && (
        <ul className="lang-switch-menu" role="listbox" aria-label={t('Language')}>
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                lang={l.html}
                aria-selected={l.code === LANG}
                className={l.code === LANG ? 'active' : ''}
                onClick={() => { setOpen(false); switchLanguage(l.code, pathname) }}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
