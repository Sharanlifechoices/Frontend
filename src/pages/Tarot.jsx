import { Link } from 'react-router-dom'
import { LANG, t } from '../i18n'
import { track } from '../lib/analytics'
import './Tarot.css'

// The Tarot page (Sharan, 2026-12-20, from the claude.ai artifact "Tarot page - preview"): Free Vedic Tarot for a
// limited period. Like the Numerology page, Sharan's logo is the way in: the logo here (and the navbar logo on
// this page) opens /free-tarot, the Free Vedic Tarot 12 Houses game (public/tarot-app/, tools/build_vedic_tarot.py).
const logo = 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_400,c_limit/v1781609743/site/brand/logo.png'

// Your Houses 2027 (Sharan, 2026-12-29): Sharan Ji Baba's 16:9 video, one per language, made with our own
// video tools (his real clip and voice). Files: public/tarot-video/houses-2027[.<lang>].mp4 + .jpg poster.
const VIDEO_LANGS = ['zh', 'ja', 'es']
const videoBase = `/tarot-video/houses-2027${VIDEO_LANGS.includes(LANG) ? `.${LANG}` : ''}`

const steps = [
  ['1. Your details', 'Your first name, date of birth and your question. Add your birth time and place if you know them.'],
  ['2. Baba Ji reads your stars', 'Your NumberSaySo number, your birth card and the planets for today, with a welcome from Baba Ji.'],
  ['3. Pick your ten cards', 'Hold your question, shuffle and pick ten cards with your own hand for the Celtic Cross. Turn them one by one.'],
  ['4. Keep your reading', 'Baba Ji gathers the cards, your numbers and your stars into one story. Download it as a PDF to keep.'],
]

const books = [
  ['Tarot Course Syllabus', 'All 78 cards: symbols, colours, the planets and signs behind them, upright and reversed meanings, and the reading methods.'],
  ['Tarot Student Workbook', 'Your practice journal: spreads, reading records and self-checks that build confidence step by step.'],
  ['Tarot Question Techniques', "The reader's art of asking: preparation, mantra, intention and the six keys to a clear question. Its own companion booklet, included."],
]

const faqs = [
  ['Is the reading really free?', 'Yes, for a limited period. Enter your details, pick and turn your cards and download your reading as a PDF.'],
  ['What do I need?', 'Your first name and date of birth. Your birth time and place are optional and make the planets more exact.'],
  ['What is the Celtic Cross?', 'A classic ten-card spread: where you stand, what crosses you, where you come from, where it is leading, and the energies around you.'],
  ['Will you keep my details?', 'Only if you tick the box when you download your PDF. You can ask us to remove them at any time.'],
  ['Can tarot tell my future?', 'Here tarot is for reflection. It shows energies and possibilities; your choices shape your path.'],
]

export default function Tarot() {
  return (
    <div className="tarot-page">
      <section className="tp-band" id="free">
        <div className="tp-in tp-hero">
          <div className="tp-copy">
            <span className="tp-tag">{t('Free for a limited period')}</span>
            <h1>{t('Free Vedic Tarot')}</h1>
            <p className="tp-lead">{t('Tarot with Baba Ji: ten cards in the Celtic Cross, read through your NumberSaySo numbers, your birth card and the planets for today. With Sharan Ji Baba.')}</p>
            <ul className="tp-ticks">
              <li>{t("Baba Ji's welcome and your stars for today")}</li>
              <li>{t('You shuffle and pick your own ten cards')}</li>
              <li>{t("Baba Ji's story of your whole reading")}</li>
              <li>{t('Your reading as a PDF to keep')}</li>
            </ul>
            <div className="tp-row">
              <Link className="tp-btn tp-go tp-big" to="/free-tarot">{t('Start my free reading')}</Link>
              <a className="tp-btn" href="#course">{t('Learn tarot yourself')}</a>
            </div>
            <p className="tp-note">{t('You need only your first name and date of birth.')}</p>
          </div>
          {/* Sharan's logo is the doorway to the game, as on the Numerology page */}
          <Link to="/free-tarot" className="tp-logo-door" aria-label={t('Tap the logo to start your free Vedic Tarot reading')}>
            <span className="tp-fan" aria-hidden="true">
              <img src="/tarot-app/cards/10_Wheel_of_Fortune.jpg" alt="" loading="lazy" />
              <img src="/tarot-app/cards/19_Sun.jpg" alt="" loading="lazy" />
              <img src="/tarot-app/cards/17_Star.jpg" alt="" loading="lazy" />
            </span>
            <span className="tp-logo-ring"><img src={logo} alt="My LifeChoices" /></span>
            <span className="tp-logo-cap">{t('Tap the logo to begin')}</span>
          </Link>
        </div>
      </section>

      <section className="tp-band tp-alt" id="houses-2027">
        <div className="tp-in tp-video">
          <div className="tp-copy">
            <p className="tp-eyebrow">{t('Your Houses 2027')}</p>
            <h2>{t('Make 2027 your best year with the Vedic Tarot')}</h2>
            <p className="tp-lead">{t('Sharan Ji Baba on your twelve houses for 2027, read through every sign, every planet and your nakshatras. For learning and reflection, with love.')}</p>
            <div className="tp-row">
              <Link className="tp-btn tp-go" to="/free-tarot">{t('Start my free reading')}</Link>
            </div>
          </div>
          <video className="tp-film" controls playsInline preload="none" poster={`${videoBase}.jpg`}
            onPlay={() => track('tarot_video_play', { video: 'houses_2027', lang: LANG })}>
            <source src={`${videoBase}.mp4`} type="video/mp4" />
          </video>
        </div>
      </section>

      <section className="tp-band tp-alt" id="how">
        <div className="tp-in">
          <h2>{t('How your free reading works')}</h2>
          <div className="tp-steps">
            {steps.map(([title, text]) => (
              <div className="tp-step" key={title}><b>{t(title)}</b><p>{t(text)}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="tp-band" id="course">
        <div className="tp-in tp-books">
          <img src="/covers/course-tarot.jpg" alt={t('The three books of the Tarot Learning Package')} loading="lazy" />
          <div>
            <p className="tp-eyebrow">{t('Tarot Learning Package')}</p>
            <h2>{t('Loved your reading? Learn to read the cards yourself')}</h2>
            {books.map(([title, text], i) => (
              <div className="tp-bk" key={title}><i>{i + 1}</i><h3>{t(title)}</h3><p>{t(text)}</p></div>
            ))}
            <div className="tp-row" style={{ marginTop: 16 }}>
              <Link className="tp-btn tp-go" to="/courses/tarot">{t('See the Tarot book set')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="tp-band tp-alt" id="more">
        <div className="tp-in">
          <h2>{t('Go deeper with Sharan Ji Baba')}</h2>
          <div className="tp-offers">
            <div className="tp-offer">
              <h3>{t('Personal reading')}</h3>
              <p>{t('One to one with Sharan Ji Baba: your full Vedic tarot, your numbers, your chart and the questions that matter to you now.')}</p>
              <button type="button" className="tp-btn tp-go" onClick={() => window.dispatchEvent(new Event('open-contact'))}>{t('Ask on WhatsApp')}</button>
            </div>
            <div className="tp-offer">
              <h3>{t('NumberSaySo numerology')}</h3>
              <p>{t("Your date of birth holds your numbers. Sharan Ji Baba's nine NumberSaySo books explain each number and its Vedic planet.")}</p>
              <Link className="tp-btn" to="/books">{t('See the numerology books')}</Link>
            </div>
            <div className="tp-offer">
              <h3>{t('Free NumberSaySo reading')}</h3>
              <p>{t('Already tried the cards? Meet your numbers too with the free NumberSaySo reading.')}</p>
              <Link className="tp-btn" to="/free-reading">{t('Free numerology reading')}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="tp-band">
        <div className="tp-in">
          <div className="tp-honest">
            <b>{t('The cards do not tell you what to think. They help you ask the right questions.')}</b><br />
            {t('Tarot here is for learning and reflection. It describes energies and possibilities, not fixed fate, and it does not replace medical, legal or financial advice.')}
          </div>
        </div>
      </section>

      <section className="tp-band tp-alt" id="faq">
        <div className="tp-in">
          <h2>{t('Questions')}</h2>
          <div>
            {faqs.map(([q, a]) => (
              <details className="tp-faq" key={q}><summary>{t(q)}</summary><p>{t(a)}</p></details>
            ))}
          </div>
          <p className="tp-note">{t('Card pictures from the 1909 Rider-Waite deck and a Marseille deck printed by Lequart, Paris.')}</p>
        </div>
      </section>
    </div>
  )
}
