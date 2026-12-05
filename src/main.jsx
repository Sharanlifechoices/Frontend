import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthProvider'
import { CartProvider } from './context/CartProvider'
import { captureFirstTouch } from './lib/attribution'
import { BASENAME, CURRENT, loadLanguage } from './i18n'
import './index.css'

captureFirstTouch()
document.documentElement.lang = CURRENT.html

// The page's language dictionary is loaded before the first render, so text never flickers from English.
loadLanguage().catch(() => {}).finally(() => createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={BASENAME}>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
))
