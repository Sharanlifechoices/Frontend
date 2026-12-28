import { languagesOf } from '../../lib/catalog'
import { LANG, LANGUAGES, t } from '../../i18n'

/**
 * One line under a book or course: which languages its PDF comes in. On the English site it stays silent
 * while there is only English; the other languages' pages then say that the content is in English.
 */
export default function BookLanguages({ item, className = 'cm-muted', englishOnly = 'These books are written in English.' }) {
  const langs = languagesOf(item)
  if (langs.length < 2) return LANG === 'en' ? null : <p className={className}>{t(englishOnly)}</p>
  return (
    <p className={className}>
      {t('PDF languages, all included:')}{' '}
      {LANGUAGES.filter((l) => langs.includes(l.code)).map((l, n) => (
        <span key={l.code}>{n > 0 && ' · '}<span lang={l.html}>{l.label}</span></span>
      ))}
    </p>
  )
}
