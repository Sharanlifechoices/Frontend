import { useEffect } from 'react'

// Mira, the Maharishi Yoga Peeth voice and chat assistant, built in Sharan's ElevenLabs account.
// Her words, voice and limits live in the ElevenLabs dashboard; this only shows her button.
// Shown on /retreats only (see App.jsx), bottom-left so the Mail Us / Contact Us / Book Session
// buttons on the right stay where they are. The agent id is public (it is visible in the page),
// not a secret. ElevenLabs only accepts it from the domains on the agent's allowlist.
const MIRA_AGENT_ID = import.meta.env.VITE_MIRA_AGENT_ID || 'agent_9601m8x7e4j3fvfvvqenm81gg1p0'
// Pinned so a new ElevenLabs release can't change the site without us noticing.
const WIDGET_SRC = 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.28.1/dist/index.js'

function loadWidgetScript() {
  if (document.querySelector(`script[src="${WIDGET_SRC}"]`)) return
  const s = document.createElement('script')
  s.src = WIDGET_SRC
  s.async = true
  s.type = 'text/javascript'
  document.body.appendChild(s)
}

export default function MiraWidget() {
  useEffect(() => { if (MIRA_AGENT_ID) loadWidgetScript() }, [])
  if (!MIRA_AGENT_ID) return null
  return (
    <elevenlabs-convai
      agent-id={MIRA_AGENT_ID}
      placement="bottom-left"
      avatar-image-url="/mira/mira-avatar.jpg"
    ></elevenlabs-convai>
  )
}
