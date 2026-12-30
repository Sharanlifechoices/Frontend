import { useEffect, useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { t } from '../../i18n'
import { track } from '../../lib/analytics'
import { api } from '../../lib/api'

/** "Ask Mira on WhatsApp", for people booking a session. Draws nothing while Mira is switched off on the server. */
export default function AskMira({ where }) {
  const [url, setUrl] = useState('')

  useEffect(() => {
    let live = true
    api.get('/mira/whatsapp', { auth: false }).then((r) => live && setUrl(r?.url || '')).catch(() => {})
    return () => { live = false }
  }, [])

  if (!url.startsWith('https://wa.me/')) return null
  return (
    <p className="cm-muted cm-center" style={{ marginTop: '0.9rem' }}>
      <a href={url} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_click', { location: `mira_${where}` })}>
        <FaWhatsapp aria-hidden="true" /> {t('Questions about your session? Ask Mira on WhatsApp')}
      </a>
    </p>
  )
}
