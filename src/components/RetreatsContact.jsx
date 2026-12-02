import { FaWhatsapp, FaEnvelope } from 'react-icons/fa'
import { track } from '../lib/analytics'
import './RetreatsContact.css'

export default function RetreatsContact() {
  return (
    <>
      <a
        href="mailto:yogisidharthrishikesh@gmail.com?cc=support@my-lifechoices.com"
        className="mail-us-fab"
        aria-label="Mail us"
        onClick={() => track('email_click', { location: 'retreats' })}
      >
        <FaEnvelope className="mail-us-fab-icon" />
        <span>Mail Us</span>
      </a>
      <a
        href="https://wa.me/message/G6YFDMJ6RZJXN1"
        target="_blank"
        rel="noopener noreferrer"
        className="contact-fab"
        aria-label="Contact us on WhatsApp"
        onClick={() => track('whatsapp_click', { location: 'retreats' })}
      >
        <FaWhatsapp className="contact-fab-icon" />
        <span>Contact Us</span>
      </a>
    </>
  )
}
