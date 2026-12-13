import { useEffect, useRef } from 'react'

// Mira, the Maharishi Yoga Peeth voice and chat assistant, built in Sharan's ElevenLabs account.
// Her words, voice and limits live in the ElevenLabs dashboard; this only shows her button.
// Shown on /retreats only (see App.jsx), bottom-left so the Mail Us / Contact Us / Book Session
// buttons on the right stay where they are. The agent id is public (it is visible in the page),
// not a secret. ElevenLabs only accepts it from the domains on the agent's allowlist.
const MIRA_AGENT_ID = import.meta.env.VITE_MIRA_AGENT_ID || 'agent_9601m8x7e4j3fvfvvqenm81gg1p0'
// Pinned so a new ElevenLabs release can't change the site without us noticing. The theme below
// targets this version's class names (checked against 0.28.1); re-check it when bumping.
const WIDGET_SRC = 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.28.1/dist/index.js'

const TEXT = JSON.stringify({
  main_label: "Namaste, I'm Mira.",
  start_call: 'Speak with Mira',
})

// Navy and gold theme to match the site, plus Mira's artwork on the closed card.
// The widget draws inside its own shadow root, so the styles are added there.
const THEME_CSS = `
:host, * {
  --el-base: #101a45 !important; --el-base-hover: #1a2760 !important;
  --el-base-active: #22306f !important; --el-base-border: #3a4a8a !important;
  --el-base-subtle: #c9cbe6 !important; --el-base-primary: #f7ecd0 !important;
  --el-accent: #f2b93b !important; --el-accent-hover: #f6c85c !important;
  --el-accent-active: #e0a52a !important; --el-accent-border: #f2b93b !important;
  --el-accent-primary: #1a1240 !important;
}
.rounded-sheet.cursor-pointer {
  --mira-w: min(300px, calc(100vw - 48px));
  position: relative;
  width: var(--mira-w);
  padding-top: calc(var(--mira-w) / 2.6 + 4px);
  background: linear-gradient(180deg, #14205a, #0b1236) !important;
  border: 1px solid rgba(246, 210, 122, 0.55);
}
.rounded-sheet.cursor-pointer::before {
  content: '';
  position: absolute;
  left: 0; right: 0; top: 0;
  height: calc(var(--mira-w) / 2.6);
  background: url('/mira/mira-card.webp') center / cover no-repeat;
}
/* Her artwork already shows her face, so drop the small round avatar on the closed card. */
.rounded-sheet.cursor-pointer .min-w-60 > :first-child:not(:only-child) { display: none; }
/* Smaller closed card (Sharan, 2026-12-13): the whole card scaled down so it does not cover the page. */
.rounded-sheet.cursor-pointer { zoom: 0.62; }
@media (max-width: 640px) {
  .rounded-sheet.cursor-pointer { --mira-w: min(260px, calc(100vw - 48px)); }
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

// Returns true once the theme is in place (or was already).
function applyTheme(el) {
  const root = el?.shadowRoot
  if (!root || !root.childElementCount) return false
  if (root.querySelector('style[data-mira-theme]')) return true
  const style = document.createElement('style')
  style.dataset.miraTheme = ''
  style.textContent = THEME_CSS
  root.appendChild(style)
  return true
}

export default function MiraWidget() {
  const ref = useRef(null)

  useEffect(() => {
    if (!MIRA_AGENT_ID) return
    loadWidgetScript()
    // The widget renders after its script loads; wait for it (up to 30 s) and add the theme.
    let tries = 0
    const timer = setInterval(() => {
      if (applyTheme(ref.current) || ++tries > 150) clearInterval(timer)
    }, 200)
    return () => clearInterval(timer)
  }, [])

  if (!MIRA_AGENT_ID) return null
  return (
    <elevenlabs-convai
      ref={ref}
      agent-id={MIRA_AGENT_ID}
      placement="bottom-left"
      avatar-image-url="/mira/mira-avatar.jpg"
      text-contents={TEXT}
    ></elevenlabs-convai>
  )
}
