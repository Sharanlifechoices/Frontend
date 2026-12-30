import { FiArrowUpRight, FiPlay } from 'react-icons/fi'
import './WizTec.css'
import { track } from '../lib/analytics'
import { t, LANG } from '../i18n'
import AutoVideo from '../components/AutoVideo'
import { openWizTecEnquiry } from '../lib/wiztecEnquiry'

// Pitch video: Sharan's HeyGen avatar video (portrait), served from public/wiztec/.
// To use a YouTube video instead, clear PITCH_VIDEO_SRC and paste the YouTube id
// (the part after "v=" or "youtu.be/") into PITCH_VIDEO_ID.
// Dubbed versions (HeyGen video translation, Sharan's own voice) per language. A language left out
// plays the English video and shows "The video is in English." under it.
const DUBBED = { zh: true, ja: true, es: true }
const HAS_DUB = LANG !== 'en' && Boolean(DUBBED[LANG])
const PITCH_VIDEO_SRC = HAS_DUB ? `/wiztec/pitch.${LANG}.mp4` : '/wiztec/pitch.mp4'
const PITCH_VIDEO_POSTER = '/wiztec/pitch-poster.jpg'
const PITCH_VIDEO_ID = ''

const WHATSAPP = 'https://wa.me/6589220656'

// "From" above a price. Its own key, because the word "From" alone already means something else elsewhere.
const PRICE_FROM = LANG === 'en' ? 'From' : t('Price: from')

const pains = [
  {
    title: 'Huge costs',
    text: 'Every small change came with a bill. A new page, a new price, a broken button - each one cost money, and the costs never stopped.',
  },
  {
    title: 'Weeks of waiting',
    text: 'A fix that should take ten minutes took weeks of messages, reminders and waiting for someone else to find the time.',
  },
  {
    title: 'No way to fix it yourself',
    text: 'It was my business and my website, but I could not change a thing without calling someone. That is not ownership.',
  },
]

const offers = [
  {
    num: '01',
    title: 'Your own business OS',
    text: 'One private app for the way your business really runs: enquiries, bookings, staff tasks, customers and your daily numbers, in one place instead of WhatsApp groups and spreadsheets.',
  },
  {
    num: '02',
    title: 'A website with your avatar video',
    text: 'A fresh website in your own colours, with a video avatar of you that greets every visitor and tells your story, even while you sleep.',
  },
  {
    num: '03',
    title: 'A voice assistant, if you want one',
    text: 'An optional voice bot that answers questions and takes enquiries in your words, day and night. Only when it truly helps your business.',
  },
]

const steps = [
  { title: 'Get to know you', text: 'A short form and a chat: your business, your colours, your photos, your goals - and your written OK for anything with your face or voice.' },
  { title: 'Research', text: 'We study the best websites in your trade and your town, so yours starts ahead of them.' },
  { title: 'Concept', text: 'You see a first look of your website and your dashboard, in your own colours, before any big build begins.' },
  { title: 'Website and avatar video', text: 'Your new website, with a video avatar of you that greets visitors and tells your story. A preview comes to you on WhatsApp.' },
  { title: 'Your dashboard', text: 'One place for everything you need to run the business: enquiries, bookings, customers, tasks and daily numbers.' },
  { title: 'Handover', text: 'You own it all: your domain, your accounts, your data and your code. We stay on hand if you want us.' },
]

const proof = [
  'Website with its own customer records (CRM)',
  'Online bookings and secure payments',
  'Book and course downloads, sent only after payment',
  'The same site in English, Chinese, Japanese and Spanish',
  'Mira, a voice assistant for retreat enquiries',
  'A free numerology reading app for every visitor',
]

const team = [
  {
    role: 'CEO - AI Design Engineer',
    name: 'Sharan',
    initials: 'S',
    img: 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_400,c_limit/v1781609732/site/team/sharan.jpg',
    desc: 'Founder of WizTec and the designer of its systems. After years of paying others to fix his own website, Sharan learned to design and build with AI himself - and now builds the same freedom for other business owners. Ancient wisdom, modern tools, one clear purpose: transformation.',
  },
  {
    role: 'CFO',
    name: 'Ms Tanvi',
    initials: 'T',
    img: 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_400,c_limit/v1781609734/site/team/tanvi.jpg',
    desc: 'Keeps WizTec\'s numbers clear and honest. Tanvi looks after budgets, planning and the business side of every project, so each client knows what they are getting and every build stays on track.',
  },
  {
    role: 'CTO',
    name: 'Tushar Choudary',
    initials: 'TC',
    img: 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_400,c_limit/v1781609735/site/team/tushar.jpg',
    desc: 'Leads the technical and visual side. A drone pilot, video director and designer, Tushar turns every build into something that works well and looks the part - from avatar videos to the final launch.',
  },
]

// Colourful "Baba Ji AI formula" artwork for the hero: numbers 1-9 on a
// circle, joined by lines, over glowing colour. Pure SVG, no image file.
function FormulaArt() {
  const cx = 600
  const cy = 400
  const r = 270
  const pts = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 - Math.PI / 2
    return { n: i + 1, x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  })
  const lines = []
  pts.forEach((p, i) => {
    const q = pts[(i * 2) % 9]
    const s = pts[(i + 4) % 9]
    lines.push([p, q], [p, s])
  })
  return (
    <svg className="wiztec-formula" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="wzGlowA" cx="20%" cy="25%" r="55%">
          <stop offset="0%" stopColor="#ff3d81" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ff3d81" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wzGlowB" cx="82%" cy="30%" r="55%">
          <stop offset="0%" stopColor="#ffb703" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ffb703" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wzGlowC" cx="55%" cy="95%" r="60%">
          <stop offset="0%" stopColor="#00d4c8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#00d4c8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wzGlowD" cx="10%" cy="90%" r="50%">
          <stop offset="0%" stopColor="#7b2ff7" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#7b2ff7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wzLine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffb703" />
          <stop offset="50%" stopColor="#ff3d81" />
          <stop offset="100%" stopColor="#00d4c8" />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="#05030d" />
      <rect width="1200" height="800" fill="url(#wzGlowD)" />
      <rect width="1200" height="800" fill="url(#wzGlowA)" />
      <rect width="1200" height="800" fill="url(#wzGlowB)" />
      <rect width="1200" height="800" fill="url(#wzGlowC)" />
      <g className="wiztec-formula-wheel">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="url(#wzLine)" strokeWidth="1.5" opacity="0.55" />
        <circle cx={cx} cy={cy} r={r * 0.62} fill="none" stroke="#fff" strokeWidth="1" opacity="0.15" strokeDasharray="4 10" />
        <circle cx={cx} cy={cy} r={r * 1.35} fill="none" stroke="#fff" strokeWidth="1" opacity="0.08" />
        {lines.map(([a, b], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="url(#wzLine)" strokeWidth="1" opacity="0.35" />
        ))}
        {pts.map((p) => (
          <g key={p.n} className="wiztec-formula-num">
            <circle cx={p.x} cy={p.y} r="26" fill="#05030d" stroke="url(#wzLine)" strokeWidth="1.5" opacity="0.9" />
            <text x={p.x} y={p.y + 8} textAnchor="middle" fill="#fff" fontSize="24" fontWeight="700" opacity="0.85">{p.n}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}

function PitchVideo() {
  if (PITCH_VIDEO_SRC) {
    return (
      <div className="wiztec-video-frame wiztec-video-portrait">
        <AutoVideo
          soundOnFirstTap
          wrapStyle={{ position: 'absolute', inset: 0 }}
          src={PITCH_VIDEO_SRC}
          poster={PITCH_VIDEO_POSTER}
          title={t('The WizTec pitch')}
          onPlay={() => track('wiztec_pitch_play')}
        />
      </div>
    )
  }
  if (PITCH_VIDEO_ID) {
    return (
      <div className="wiztec-video-frame">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${PITCH_VIDEO_ID}?autoplay=1&mute=1&playsinline=1&rel=0`}
          title={t('The WizTec pitch')}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }
  return (
    <div className="wiztec-video-frame wiztec-video-soon">
      <FormulaArt />
      <div className="wiztec-video-soon-inner">
        <span className="wiztec-play"><FiPlay /></span>
        <p>{t('Pitch video coming soon')}</p>
      </div>
    </div>
  )
}

export default function WizTec() {
  // WhatsApp buttons first open the short WizTec form (saved in the CRM), which then opens WhatsApp.
  // The plain wa.me link stays as the href, so it still works without JavaScript.
  const onWhatsApp = (where) => (e) => {
    e.preventDefault()
    track('whatsapp_click', { location: `wiztec_${where}` })
    openWizTecEnquiry(where)
  }

  return (
    <div className="wiztec-page">

      {/* Hero: Sharan's pitch video on the left, the words on the right (Sharan, 2026-12-29: no "Watch the pitch"
          button, the video is simply there and starts by itself). On phones: name, video, then the rest. */}
      <section className="wiztec-hero">
        <FormulaArt />
        <div className="wiztec-hero-shade" aria-hidden="true" />
        <div className="container wiztec-hero-inner">
          <div className="wiztec-hero-video" id="pitch">
            <PitchVideo />
            {LANG !== 'en' && !HAS_DUB && <p className="wiztec-video-note">{t('The video is in English.')}</p>}
          </div>
          <div className="wiztec-hero-head">
            <p className="wiztec-eyebrow">{t('A startup born from a real problem')}</p>
            <h1 className="wiztec-brand">
              Wiz<span className="wiztec-brand-hollow">Tec</span>
            </h1>
            <p className="wiztec-tagline">{t('The Baba Ji AI formula - new skills for transformation.')}</p>
          </div>
          <div className="wiztec-hero-body">
            <p className="wiztec-sub">
              {t('We build the systems your business runs on: your own business app, a website with your avatar video, and a voice assistant if you want one. Fast, fair, and yours to keep.')}
            </p>
            <div className="wiztec-hero-ctas">
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="wiztec-hero-cta wiztec-hero-cta-solid" onClick={onWhatsApp('hero')}>
                {t('Talk to us')} <FiArrowUpRight />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The problem */}
      <section className="wiztec-section">
        <div className="container">
          <p className="wiztec-label">{t('The problem')}</p>
          <h2 className="wiztec-h2">{t('Every website owner knows this pain.')}</h2>
          <p className="wiztec-lead">
            {t('WizTec started with my own website. I paid large sums and lost months waiting for simple fixes - and I still had no way to change anything myself. Talking to other business owners, I found the same story everywhere. Anyone with a website faces it.')}
          </p>
          <div className="wiztec-pains">
            {pains.map((p) => (
              <div className="wiztec-pain" key={p.title}>
                <h3>{t(p.title)}</h3>
                <p>{t(p.text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we build */}
      <section className="wiztec-section wiztec-section-alt">
        <div className="container">
          <p className="wiztec-label">{t('The fix')}</p>
          <h2 className="wiztec-h2">{t('So I learned to build it myself - with AI.')}</h2>
          <p className="wiztec-lead">
            {t('As an AI Design Engineer, I design the system and AI helps build it. What used to take an agency months now takes weeks, at a fair cost, and you stay in control.')}
          </p>
          <div className="wiztec-offers">
            {offers.map((o) => (
              <div className="wiztec-offer" key={o.num}>
                <span className="wiztec-offer-num">{o.num}</span>
                <h3>{t(o.title)}</h3>
                <p>{t(o.text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="wiztec-section">
        <div className="container">
          <p className="wiztec-label">{t('How it works')}</p>
          <h2 className="wiztec-h2">{t('From first chat to your own website and dashboard.')}</h2>
          <ol className="wiztec-steps">
            {steps.map((s, i) => (
              <li className="wiztec-step" key={s.title}>
                <span className="wiztec-step-num">{i + 1}</span>
                <h3>{t(s.title)}</h3>
                <p>{t(s.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Proof */}
      <section className="wiztec-section wiztec-section-alt">
        <div className="container wiztec-proof">
          <div>
            <p className="wiztec-label">{t('Proof')}</p>
            <h2 className="wiztec-h2">{t('Real systems, already working.')}</h2>
            <p className="wiztec-lead">
              {t('WizTec has already built industry-standard operating systems for the security industry, and we love helping small businesses transform. The My LifeChoices website you are on right now runs on one too:')}
            </p>
          </div>
          <ul className="wiztec-proof-list">
            {proof.map((p) => <li key={p}>{t(p)}</li>)}
          </ul>
        </div>
      </section>

      {/* Honest prices */}
      <section className="wiztec-section">
        <div className="container">
          <p className="wiztec-label">{t('Honest prices')}</p>
          <h2 className="wiztec-h2">{t('Keeping it real, up front.')}</h2>
          <p className="wiztec-lead">
            {t('No surprises. Every project starts small, and you only go further when you love what you see.')}
          </p>
          <div className="wiztec-prices">
            <div className="wiztec-price">
              <span className="wiztec-price-from">{PRICE_FROM}</span>
              <span className="wiztec-price-num">SGD 3,000</span>
              <h3>{t('Proof of concept')}</h3>
              <p>{t('A working first look of your app and website, built around your business.')}</p>
            </div>
            <div className="wiztec-price">
              <span className="wiztec-price-from">{PRICE_FROM}</span>
              <span className="wiztec-price-num">SGD 25,000</span>
              <h3>{t('Your full business OS')}</h3>
              <p>{t('The complete system: website, avatar video, dashboard, customer records, bookings and more.')}</p>
            </div>
          </div>
          <p className="wiztec-price-note">
            {t('Bigger systems, like our own, go well beyond that. We will always tell you honestly what you need.')}
          </p>
        </div>
      </section>

      {/* Team */}
      <section className="wiztec-section wiztec-section-alt" id="team">
        <div className="container">
          <p className="wiztec-label">{t('The people behind WizTec')}</p>
          <h2 className="wiztec-h2">{t('Meet the team')}</h2>
          <div className="wiztec-team-grid">
            {team.map((member) => (
              <div className="wiztec-card" key={member.name}>
                <div className="wiztec-avatar">
                  {member.img
                    ? <img src={member.img} alt={member.name} loading="lazy" decoding="async" />
                    : <span>{member.initials}</span>}
                </div>
                <div className="wiztec-card-body">
                  <span className="wiztec-card-role">{t(member.role)}</span>
                  <h3 className="wiztec-card-name">{member.name}</h3>
                  <p className="wiztec-card-desc">{t(member.desc)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="wiztec-mission">
        <div className="container wiztec-mission-inner">
          <div className="wiztec-mission-divider" />
          <h2 className="wiztec-h2">{t('Tired of paying and waiting?')}</h2>
          <p className="wiztec-mission-text">
            {t('Tell us how your business runs today. We will show you what your own system could look like.')}
          </p>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="wiztec-cta-btn" onClick={onWhatsApp('footer')}>
            {t('Message us on WhatsApp')} · +65 8922 0656 <FiArrowUpRight />
          </a>
          <p className="wiztec-closing">{t('WizTec - new skills for transformation.')}</p>
        </div>
      </section>

    </div>
  )
}
