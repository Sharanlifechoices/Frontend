import { useEffect, useRef } from 'react'
import { LANG } from '../i18n'

// Baba Ji, Sharan's own voice (ElevenLabs voice clone "Sharan Ji Baba") as a conversation agent.
// Shown on /free-reading only, after the visitor presses "Talk with Baba Ji" in the app.
// His words, voice and limits live in the ElevenLabs dashboard (agent "Baba Ji"); this only shows
// his button. The agent id is public (it is visible in the page), not a secret. ElevenLabs only
// accepts it from the domains on the agent's allowlist. The app passes the visitor's first name and
// the number of the birth date in their blueprint, so Baba never works the number out himself.
const BABA_AGENT_ID = import.meta.env.VITE_BABA_AGENT_ID || 'agent_4601m9hzq6a0f40beap0dr8hyx4q'
// Same pinned widget version as Mira (MiraWidget.jsx).
const WIDGET_SRC = 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.28.1/dist/index.js'

// On the Spanish, Japanese and Chinese pages Baba starts in that language (the agent has these
// languages and its "Agent language" override on). English pages keep English; visitors can still
// pick another language from the widget.
const BABA_LANGS = ['es', 'ja', 'zh']

const TEXT = JSON.stringify({
  main_label: "Namaste, I'm Baba Ji.",
  start_call: 'Talk with Baba Ji',
})

const THEME_CSS = `
:host, * {
  --el-base: #101a45 !important; --el-base-hover: #1a2760 !important;
  --el-base-active: #22306f !important; --el-base-border: #3a4a8a !important;
  --el-base-subtle: #c9cbe6 !important; --el-base-primary: #f7ecd0 !important;
  --el-accent: #f2b93b !important; --el-accent-hover: #f6c85c !important;
  --el-accent-active: #e0a52a !important; --el-accent-border: #f2b93b !important;
  --el-accent-primary: #1a1240 !important;
}
`

function loadWidgetScript() {
  if (document.querySelector(`script[src="${WIDGET_SRC}"]`)) return
  const s = document.createElement('script')
  s.src = WIDGET_SRC
  s.async = true
  s.type = 'text/javascript'
  document.body.appendChild(s)
}

function applyTheme(el) {
  const root = el?.shadowRoot
  if (!root || !root.childElementCount) return false
  if (root.querySelector('style[data-baba-theme]')) return true
  const style = document.createElement('style')
  style.dataset.babaTheme = ''
  style.textContent = THEME_CSS
  root.appendChild(style)
  return true
}

export default function BabaWidget({ name, number }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!BABA_AGENT_ID) return
    loadWidgetScript()
    let tries = 0
    const timer = setInterval(() => {
      if (applyTheme(ref.current) || ++tries > 150) clearInterval(timer)
    }, 200)
    return () => clearInterval(timer)
  }, [number, name])

  if (!BABA_AGENT_ID || !number) return null
  const vars = JSON.stringify({ name: name || 'friend', number: String(number) })
  return (
    <elevenlabs-convai
      key={`${number}|${name}`}
      ref={ref}
      agent-id={BABA_AGENT_ID}
      placement="bottom-left"
      avatar-image-url="/baba/poster.jpg"
      text-contents={TEXT}
      dynamic-variables={vars}
      override-language={BABA_LANGS.includes(LANG) ? LANG : undefined}
    ></elevenlabs-convai>
  )
}
