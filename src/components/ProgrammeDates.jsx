import { programmes, euros, PROGRAMME_CURRENCY } from '../data/programmes'
import { Link } from 'react-router-dom'
import { t } from '../i18n'
import './ProgrammeDates.css'

/** Dates and prices for the 10 day retreat and the three teacher trainings (data in data/programmes.js). */
export default function ProgrammeDates() {
  return (
    <section className="programme-dates" aria-labelledby="programme-dates-title">
      <div className="container">
        <p className="section-label">{t('Maharishi Yoga Peeth, Rishikesh')}</p>
        <h2 id="programme-dates-title" className="section-title">
          {t('Dates &')} <span className="gradient-text">{t('Prices')}</span>
        </h2>
        <ul className="programme-grid">
          {programmes.map((p) => (
            <li key={p.id} className="card programme-card">
              <p className="programme-days">{t('{n} days', { n: p.days })}</p>
              <h3 className="programme-name">{t(p.name)}</h3>
              <p className="programme-when">{t(p.dates)}</p>
              <div className="programme-prices">
                <div>
                  <span className="programme-room">{t('Twin share')}</span>
                  <span className="programme-price">{euros(p.twin)}</span>
                </div>
                <div>
                  <span className="programme-room">{t('Private room')}</span>
                  <span className="programme-price">{euros(p.private)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="programme-note">
          {t('Prices in {currency}, per person. To check availability, contact Siddharth Ji on', { currency: PROGRAMME_CURRENCY })}{' '}
          <a href="tel:+919627724204">+91 9627724204</a> {t('or')} <Link to="/retreats#enquire">{t('send an enquiry')}</Link>.
        </p>
      </div>
    </section>
  )
}
