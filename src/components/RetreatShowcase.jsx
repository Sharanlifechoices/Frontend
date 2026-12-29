import { Link } from 'react-router-dom'
import { FaBookOpen } from 'react-icons/fa'
import { courses } from '../data/coursesData'
import { useCart } from '../context/cart-context'
import { catalogIdFor } from '../lib/catalog'
import AddToCartButton from './commerce/AddToCartButton'
import BookLanguages from './commerce/BookLanguages'
import { t } from '../i18n'
import './RetreatShowcase.css'

// Retreats page, first screen (Sharan, 2026-12-13), the same formula as the Numerology page: the title on
// top, then three side by side in one screen: the 10 Day Retreat logo (the same logo as on Meditation &
// Yogic Breathwork, linking to the course), Sharan's yoga video from the Gallery ("The Maharishi Formula",
// the last YouTube id in src/data/shorts.js), and the 10 Day Retreat book set with its own write-up,
// Buy now, and Ask Mira / Enquire for the retreat itself.
const RETREAT_VIDEO_ID = 'H_eBunmoQKo'
const course = courses.find((c) => c.slug === 'retreat-10-day')

// Opens Mira's chat if her ElevenLabs widget is on the page, otherwise takes people to the enquiry form.
function askMira() {
  const root = document.querySelector('elevenlabs-convai')?.shadowRoot
  const buttons = root ? [...root.querySelectorAll('button')] : []
  const pick = buttons.find((b) => /chat|text|message/i.test(`${b.getAttribute('aria-label') || ''} ${b.title || ''}`))
    || buttons.find((b) => /mira|speak|call/i.test(b.textContent || ''))
  if (pick) { pick.click(); return }
  document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth' })
}

export default function RetreatShowcase({ heading }) {
  const { catalog } = useCart()
  const item = course ? catalog?.byId[catalogIdFor(course)] : null
  if (!course) return null

  return (
    <section className="rs-hero">
      <div className="container rs-wrap">
        <div className="rs-top">{heading}</div>

        <div className="rs-stage">
          <Link to={`/courses/${course.slug}`} className="rs-logo" aria-label={t('10 Day Retreat')}>
            <img src="/logos/retreat.png" alt={t('Retreat Yoga Alliance')} />
            <span className="rs-logo-title">{t('10 Day Retreat')}</span>
            <span className="rs-logo-sub">{t('Syllabus & Work Book')}</span>
          </Link>

          <div className="rs-video">
            <iframe src={`https://www.youtube-nocookie.com/embed/${RETREAT_VIDEO_ID}?autoplay=1&mute=1&playsinline=1&rel=0`}
              title={t('The Maharishi Formula')} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          </div>

          <div className="rs-panel">
            <p className="rs-tagline">{t(course.tagline)}</p>
            <div className="rs-bookrow">
              <img className="rs-cover" src={course.cover} alt={`${t(course.title)} - ${t(course.subtitle)}`} loading="lazy" />
              <div className="rs-blurb">
                <p className="rs-title">{t(course.title)} - <span className="gradient-text">{t(course.subtitle)}</span></p>
                <p className="rs-desc">{t(course.description)}</p>
                <ul className="rs-includes">
                  {course.includes.map((b) => (
                    <li key={b.title}><FaBookOpen aria-hidden="true" /> {t(b.title)}</li>
                  ))}
                </ul>
                <BookLanguages item={item} className="rs-note" />
              </div>
            </div>
            <div className="rs-buy">
              {item ? (
                <AddToCartButton item={item} buyNow label={t('Buy now')} />
              ) : (
                <Link to={`/courses/${course.slug}`} className="btn btn-primary"><span>{t('See the book set')}</span></Link>
              )}
              <button type="button" className="btn btn-outline" onClick={askMira}>{t('Ask Mira')}</button>
              <a href="#enquire" className="btn btn-outline">{t('Enquire')}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
