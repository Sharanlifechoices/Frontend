import { Link } from 'react-router-dom'
import './CertLogos.css'
import { t } from '../i18n'

const LOGOS = [
  { img: '/logos/rys200.png', alt: 'RYS 200 Yoga Alliance', title: '24 Day TTC200', to: '/courses/ttc200' },
  { img: '/logos/retreat.png', alt: 'Retreat Yoga Alliance', title: '10 Day Retreat', to: '/courses/retreat-10-day', accent: true },
  { img: '/logos/rys300.png', alt: 'RYS 300 Yoga Alliance', title: '28 Day TTC300', to: '/courses/ttc300' },
  { img: '/logos/rys500.png', alt: 'RYS 500 Yoga Alliance', title: '56 Day TTC500', to: '/courses/ttc500' },
  { img: '/logos/shri-tantra.png', alt: 'Shri Tantra', title: 'Shri Tantra', to: '/courses/tantra' },
]

/** The five Maharishi Yoga Peeth marks under the hero logo; each opens its course page. */
export default function CertLogos() {
  return (
    <>
    <ul className="cert-logos">
      {LOGOS.map((l) => (
        <li key={l.img} className="cert-card">
          <Link to={l.to} className="cert-link" aria-label={t('{title}: syllabus and workbook', { title: t(l.title) })}>
            <img src={l.img} alt={l.alt} width="360" height="360" loading="lazy" className="cert-img" />
            <p className={`cert-title${l.accent ? ' cert-title--accent' : ''}`}>{t(l.title)}</p>
            <p className="cert-caption">{t('Syllabus & Work Book')}</p>
          </Link>
        </li>
      ))}
    </ul>
    <p className="cert-contact-line">
      <span>{t('Check availability: Sidhharth Ji')}</span>
      <a href="tel:+919627724204">+91 9627724204</a>
      <a href="https://www.maharishiyogapeeth.com" target="_blank" rel="noopener noreferrer">www.Maharishiyogapeeth.com</a>
    </p>
    </>
  )
}
