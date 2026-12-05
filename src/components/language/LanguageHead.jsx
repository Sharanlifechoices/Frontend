import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { HiX } from 'react-icons/hi'
import { LANG, LANGUAGES, pathIn, savedLanguage, switchLanguage, t } from '../../i18n'
import './Language.css'

const SITE = 'https://www.my-lifechoices.com'

function setMeta(name, content) {
  let el = document.querySelector(`meta[name="${name}"]`)
  if (!el) { el = document.createElement('meta'); el.name = name; document.head.appendChild(el) }
  el.content = content
}

/**
 * Search engines: the page's title and description in its language, and links to the same page in every
 * other language (hreflang), updated on each page change.
 */
export function LanguageHead() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = t('My LifeChoices | Sharan - Master LifeChoice Analyst')
    setMeta('description', t("Find peace, clarity and direction in your health, relationships, career and life purpose with Sharan's numerology, BioGeometry, meditation and chakra reading services."))
    document.querySelectorAll('link[data-lang-alt]').forEach((el) => el.remove())
    const add = (hreflang, href) => {
      const el = document.createElement('link')
      el.rel = 'alternate'
      el.hreflang = hreflang
      el.href = SITE + href
      el.dataset.langAlt = ''
      document.head.appendChild(el)
    }
    LANGUAGES.forEach((l) => add(l.html, pathIn(l.code, pathname)))
    add('x-default', pathIn('en', pathname))
  }, [pathname])
  return null
}

/** For an English page seen by someone whose browser prefers Chinese: one quiet offer to switch, never forced. */
export function LanguageSuggest() {
  const { pathname } = useLocation()
  const [hidden, setHidden] = useState(false)
  const wanted = LANG === 'en' && !savedLanguage()
    ? LANGUAGES.find((l) => l.code !== 'en' && (navigator.languages || [navigator.language]).some((b) => b?.toLowerCase().startsWith(l.code)))
    : null
  if (!wanted || hidden) return null
  // Shown in the suggested language, since that is the one the visitor reads.
  return (
    <div className="lang-suggest" role="region" aria-label="Language" lang={wanted.html}>
      <span>本网站提供简体中文版本。</span>
      <button type="button" className="lang-suggest-go" onClick={() => switchLanguage(wanted.code, pathname)}>切换到中文</button>
      <button type="button" className="lang-suggest-close" aria-label="Close" onClick={() => { switchLanguage('en'); setHidden(true) }}><HiX /></button>
    </div>
  )
}
