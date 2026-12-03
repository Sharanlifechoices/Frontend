import { openMira } from '../lib/mira'
import { track } from '../lib/analytics'
import './MiraBanner.css'

/** "Chat with Mira, Speak Now" banner on /retreats: opens Mira's chat, or the enquiry form if she can't load. */
export default function MiraBanner() {
  const onClick = () => {
    track('mira_open', { location: 'retreats_banner' })
    if (!openMira()) document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <section className="mira-banner-section">
      <div className="container">
        <button type="button" className="mira-banner" onClick={onClick} aria-label="Chat with Mira, your personal retreat and course concierge. Speak now.">
          <img
            src="/mira/mira-banner-1600.webp"
            srcSet="/mira/mira-banner-800.webp 800w, /mira/mira-banner-1600.webp 1600w"
            sizes="(max-width: 920px) 100vw, 880px"
            width="1600"
            height="800"
            alt=""
            loading="lazy"
          />
        </button>
      </div>
    </section>
  )
}
