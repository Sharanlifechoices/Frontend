import { Link } from 'react-router-dom'
import { GA_ID, reopenCookieChoice } from '../lib/analytics'
import { META_PIXEL_ID } from '../lib/metaPixel'
import { t } from '../i18n'
import './Privacy.css'

// Plain-words privacy page (drafted 2026-12-29 for the Meta Pixel). Keep it true: when a form, a cookie or a service
// changes, change the matching line here and in i18n/{es,zh,ja}.js.
const SECTIONS = [
  ['What we collect', [
    'When you make an account: your name, email, date of birth, phone number if you give it, and a password that we cannot read.',
    'When you use a form or a reading and ask us to save it: your name, email, phone number, date of birth, birth time and place, and your message or question.',
    'When you buy or book: what you ordered, the date and the amount. Razorpay handles the payment; we never see your full card number.',
    'How you found us: the link or website that brought you here, kept for 90 days in your browser.',
  ]],
  ['Why we use it', [
    'To answer you, give you your reading, deliver what you bought and keep your booking.',
    'To send you news and offers, only if you ticked the box. Every such email has an unsubscribe link.',
    'To see which pages and ads are useful, so we can improve them.',
    'We do not sell your details.',
  ]],
  ['Cookies and similar storage', [
    'Needed: small notes in your browser that keep you signed in, hold your cart and remember your language and cookie choice.',
    'Visits: Google Analytics counts visits. In Europe we ask first; elsewhere it is on until you say no.',
    'Advertising: Meta (Facebook and Instagram) cookies are used only if you say yes. They tell Meta that a page was opened, a reading started, a form was sent or a purchase was made, with the amount. Our server may send Meta the same event. Meta also sees technical details such as your device and internet address.',
    'We never send Meta your name, contact details, date of birth, number, question or reading.',
  ]],
  ['Who helps us', [
    'Vercel, Render and Supabase run the website and its database. Razorpay takes payments. Resend and Zoho carry our email. Cloudinary holds our pictures. Google counts visits. YouTube plays some videos. ElevenLabs runs the voice guides. WhatsApp carries your chats with us.',
    'Some of them keep data outside Singapore. We share only what each one needs for its job.',
  ]],
  ['How long we keep it', [
    'We keep your details only while we need them to serve you or to meet legal duties such as keeping records of sales. After that we delete them.',
  ]],
  ['Your choices', [
    'You can ask to see, correct or delete your details, or take back a yes you gave us, at any time. Write to us and we will answer as soon as we can.',
    'We follow the Personal Data Protection Act (PDPA) of Singapore.',
  ]],
]

export default function Privacy() {
  return (
    <div className="privacy-page">
      <div className="container privacy-inner">
        <h1>{t('Privacy')}</h1>
        <p className="privacy-lead">{t('What My LifeChoices knows about you, why, and how to change it.')}</p>
        {SECTIONS.map(([title, lines]) => (
          <section key={title}>
            <h2>{t(title)}</h2>
            <ul>{lines.map((line) => <li key={line}>{t(line)}</li>)}</ul>
            {title === 'Cookies and similar storage' && (GA_ID || META_PIXEL_ID) && (
              <button type="button" className="privacy-cookie-btn" onClick={reopenCookieChoice}>{t('Cookie settings')}</button>
            )}
          </section>
        ))}
        <section>
          <h2>{t('Contact for privacy questions')}</h2>
          <p>
            {t('My LifeChoices by Sharan, Singapore')}<br />
            <a href="mailto:support@my-lifechoices.com">support@my-lifechoices.com</a><br />
            WhatsApp <a href="https://wa.me/6589220656" target="_blank" rel="noopener noreferrer">+65 8922 0656</a>
          </p>
        </section>
        <Link to="/" className="privacy-home">{t('Back to Home')}</Link>
      </div>
    </div>
  )
}
