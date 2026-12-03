import { programmes, euros, PROGRAMME_CURRENCY } from '../data/programmes'
import './ProgrammeDates.css'

/** Dates and prices for the 10 day retreat and the three teacher trainings (data in data/programmes.js). */
export default function ProgrammeDates() {
  return (
    <section className="programme-dates" aria-labelledby="programme-dates-title">
      <div className="container">
        <p className="section-label">Maharishi Yoga Peeth, Rishikesh</p>
        <h2 id="programme-dates-title" className="section-title">
          Dates & <span className="gradient-text">Prices</span>
        </h2>
        <ul className="programme-grid">
          {programmes.map((p) => (
            <li key={p.id} className="card programme-card">
              <p className="programme-days">{p.days} days</p>
              <h3 className="programme-name">{p.name}</h3>
              <p className="programme-when">{p.dates}</p>
              <div className="programme-prices">
                <div>
                  <span className="programme-room">Twin share</span>
                  <span className="programme-price">{euros(p.twin)}</span>
                </div>
                <div>
                  <span className="programme-room">Private room</span>
                  <span className="programme-price">{euros(p.private)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="programme-note">
          Prices in {PROGRAMME_CURRENCY}, per person. To check availability, contact Siddharth Ji on{' '}
          <a href="tel:+919627724204">+91 9627724204</a> or <a href="/retreats#enquire">send an enquiry</a>.
        </p>
      </div>
    </section>
  )
}
