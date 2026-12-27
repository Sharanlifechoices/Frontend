import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { HiMenuAlt3, HiX, HiOutlineUser, HiOutlineShoppingCart } from 'react-icons/hi'
import { useAuth } from '../context/auth-context'
import { useCart } from '../context/cart-context'
import { t } from '../i18n'
import LanguageSwitcher from './language/LanguageSwitcher'
import './Navbar.css'

const logo = 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_300,c_limit/v1781609743/site/brand/logo.png'
const mainL = 'https://res.cloudinary.com/dbb5nj0ht/image/upload/f_auto,q_auto,w_300,c_limit/v1781609743/site/brand/main-l.png'

const navLinks = [
  { path: '/', label: 'Home' },
  { path: '/numerology', label: 'Numerology' },
  { path: '/tarot', label: 'Tarot' },
  { path: '/soulmate-sketch', label: 'Soulmate Sketch' },
  // { path: '/biogeometry', label: 'BioGeometry' }, // TODO: re-enable when BioGeometry is back
  { path: '/meditation-breathwork', label: 'Meditation & Yogic Breathwork' },
  { path: '/chakra-reading', label: 'Chakra Reading' },
  { path: '/retreats', label: 'Retreats' },
  { path: '/about', label: 'About' },
  { path: '/books', label: 'Books' },
  { path: '/shop', label: 'Shop' },
  { path: '/gallery', label: 'Gallery' },
  { path: '/wiztec', label: 'WizTec' },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const tickingRef = useRef(false)
  const { user } = useAuth()
  const { count } = useCart()

  useEffect(() => {
    const handleScroll = () => {
      if (tickingRef.current) return
      tickingRef.current = true
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 50)
        tickingRef.current = false
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [location])


  return (
    <>
    <div className={`l-decoration ${scrolled ? 'scrolled' : ''}`}>
      <div className="l-decoration-container">
        <img src={mainL} alt="" draggable="false" />
      </div>
    </div>
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        {/* The logo opens Sharan's NumberSaySo Guide app (free reading); on the Tarot page it opens the Tarot with
            Baba Ji game instead (Sharan, 2026-12-20). "Home" in the menu goes to the home page. */}
        {location.pathname === '/tarot' ? (
          <Link to="/free-tarot" className="navbar-brand" title={t('Free Vedic Tarot - limited period only')} aria-label={t('My LifeChoices - open your free Vedic Tarot reading')}>
            <img src={logo} alt="My LifeChoices" className="navbar-logo" fetchPriority="high" />
            <span className="navbar-brand-caption">{t('Free Tarot')}</span>
            <span className="navbar-brand-limited">{t('Limited period only')}</span>
          </Link>
        ) : (
        <Link to="/free-reading" className="navbar-brand" title={t('Free NumberSaySo reading - limited period only')} aria-label={t('My LifeChoices - open your free NumberSaySo reading')}>
          <img src={logo} alt="My LifeChoices" className="navbar-logo" fetchPriority="high" />
          <span className="navbar-brand-caption">{t('Free Reading')}</span>
          <span className="navbar-brand-limited">{t('Limited period only')}</span>
        </Link>
        )}

        <button
          className="navbar-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={t('Toggle menu')}
        >
          {isOpen ? <HiX /> : <HiMenuAlt3 />}
        </button>

        <ul className={`navbar-links ${isOpen ? 'open' : ''}`}>
          {navLinks.map(({ path, label }) => (
            <li key={path}>
              <Link
                to={path}
                className={location.pathname === path ? 'active' : ''}
              >
                {t(label)}
              </Link>
            </li>
          ))}

        </ul>

        <div className="navbar-actions">
          <LanguageSwitcher />
          <Link
            to={user ? '/profile' : '/login'}
            className={`nav-icon ${['/profile', '/login', '/signup'].includes(location.pathname) ? 'active' : ''}`}
            aria-label={user ? t('My account') : t('Sign in')}
            title={user ? t('My account') : t('Sign in')}
          >
            <HiOutlineUser />
            {user && <span className="nav-dot" aria-hidden="true" />}
          </Link>
          <Link
            to="/cart"
            className={`nav-icon ${location.pathname === '/cart' ? 'active' : ''}`}
            aria-label={count ? t(count === 1 ? 'Cart, {n} item' : 'Cart, {n} items', { n: count }) : t('Cart')}
            title={t('Cart')}
          >
            <HiOutlineShoppingCart />
            {count > 0 && <span className="nav-badge">{count}</span>}
          </Link>
        </div>
      </div>
    </nav>
    </>
  )
}
