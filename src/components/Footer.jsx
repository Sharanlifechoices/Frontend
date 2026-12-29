import { Link } from 'react-router-dom'
import { FaWhatsapp, FaEnvelope, FaInstagram, FaFacebookF, FaYoutube, FaGlobe } from 'react-icons/fa'
import { GA_ID, reopenCookieChoice, track } from '../lib/analytics'
import { META_PIXEL_ID } from '../lib/metaPixel'
import './Footer.css'
import { t } from '../i18n'

const logo = 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_300,c_limit/v1781609743/site/brand/logo.png'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <img src={logo} alt="My LifeChoices" className="footer-logo" />
            <p>{t('Find peace, clarity and direction in your health, relationships, career and life purpose.')}</p>
          </div>

          <div className="footer-links">
            <h4>{t('Quick Links')}</h4>
            <ul>
              <li><Link to="/numerology">{t('Numerology')}</Link></li>
              {/* <li><Link to="/biogeometry">{t('BioGeometry')}</Link></li> */}
              <li><Link to="/meditation-breathwork">{t('Meditation & Breathwork')}</Link></li>
              <li><Link to="/chakra-reading">{t('Chakra Reading')}</Link></li>
              <li><Link to="/retreats">{t('Retreats')}</Link></li>
              <li><Link to="/books">{t('Books')}</Link></li>
              <li><Link to="/about">{t('About')}</Link></li>
            </ul>
          </div>

          <div className="footer-contact">
            <h4>{t('Get In Touch')}</h4>
            <a href="https://wa.me/6589220656" target="_blank" rel="noopener noreferrer" className="footer-contact-item" onClick={() => track('whatsapp_click', { location: 'footer' })}>
              <FaWhatsapp /> +65 8922 0656
            </a>
            <a href="mailto:support@my-lifechoices.com" className="footer-contact-item">
              <FaEnvelope /> support@my-lifechoices.com
            </a>
            <Link to="/wiztec" className="footer-contact-item footer-wiztec-link">
              <FaGlobe /> <span><strong>WizTec</strong> {t('- We Re-Incarnate You on the Web')}</span>
            </Link>
            <div className="footer-socials">
              <a href="https://www.instagram.com/sharan.mylifechoices" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://www.facebook.com/profile.php?id=61587717364472" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebookF /></a>
              <a href="https://www.youtube.com/@Mylifechoices-e9y" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><FaYoutube /></a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {t('2026 My LifeChoices by Sharan. All rights reserved. Your order will be processed in accordance with Singapore law.')}</p>
          <p className="footer-no-copy">{t('Our books, readings, videos and artwork may not be copied, scraped or used to train AI without written permission.')}</p>
          <Link to="/privacy" className="footer-cookie-link">{t('Privacy')}</Link>{' '}
          {(GA_ID || META_PIXEL_ID) && <button type="button" className="footer-cookie-link" onClick={reopenCookieChoice}>{t('Cookie settings')}</button>}
        </div>
      </div>
      <img src="https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_300,c_limit/v1781609742/site/brand/badal.png" alt="" className="footer-badal" aria-hidden="true" />
    </footer>
  )
}
