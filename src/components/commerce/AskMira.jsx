import { FaWhatsapp } from 'react-icons/fa'
import { t } from '../../i18n'
import { track } from '../../lib/analytics'
import { useMira } from '../../lib/useMira'

/** "Ask Mira on WhatsApp", for people booking a session. Draws nothing while Mira is switched off on the server. */
export default function AskMira({ where }) {
  const { url } = useMira()
  if (!url?.startsWith('https://wa.me/')) return null
  return (
    <p className="cm-muted cm-center" style={{ marginTop: '0.9rem' }}>
      <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', { location: `mira_${where}` })}>
        <FaWhatsapp aria-hidden="true" /> {t('Questions about your session? Ask Mira on WhatsApp')}
      </a>
    </p>
  )
}
