# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server (http://localhost:5173). Needs the backend running (see below).
- `npm run build` — production build
- `npm run lint` — ESLint (a few older files, `Home.jsx` and one line in `Navbar.jsx`, have known lint errors)

There is no frontend test suite. Backend tests live in the backend repo.

## Architecture

"My LifeChoices" (Sharan) is a Vite + React 19 + `react-router-dom` v7 SPA on **Vercel**, talking to a separate **FastAPI backend on Render** (repo: `Sharanlifechoices/Backend`, local `../sharan backend`) backed by **Supabase** (Postgres + auth). Email goes through Resend (sender domain on Zoho). Payments are Razorpay, with the **server** creating orders and verifying signatures. There is no Firebase and no EmailJS any more.

- API base URL: `VITE_API_URL` (see `.env.example`; defaults to `http://localhost:8000` in dev; set it on Vercel).
- `src/lib/api.js` is the only HTTP client. Access token lives **in memory**, refresh token in `localStorage` (`lc_refresh_token`); cross-site Vercel↔Render means no cookies. A 401 triggers one silent refresh (single-flight) and a retry. In dev every call is logged to the console (secrets redacted). Errors are `ApiError` (`.status`, `.detail`, `.fieldErrors`, `.requestId`, which matches the backend's `X-Request-ID` log field).
- `src/lib/adminApi.js` wraps it for admin calls (adds `X-Admin-Token`, or the legacy `X-Admin-Secret`, from `sessionStorage`; a 403 `Forbidden` logs out).

### Routing (`src/App.jsx`)
Lazy-loaded `<Routes>`, **except** `/secretadmin`, checked by pathname *before* `<Routes>` so it bypasses navbar/footer/FABs. The same pathname convention hides chrome elsewhere: `/retreats` swaps the Contact FAB for `RetreatsContact`; `/cart`, `/profile` and the sign-in pages (login, signup, verify-email, forgot/reset password) hide the floating Contact Us and Book Your Session buttons (`hideFabs`). Extend this convention rather than teaching shared components about routes.

### State (`src/context/`)
Contexts are split from hooks for fast-refresh lint rules: `auth-context.js` / `AuthProvider.jsx`, `cart-context.js` / `CartProvider.jsx`. Providers wrap `<App />` in `main.jsx`.
- **Auth**: signup (name, email, dob, optional phone, password; dates of birth use the typeable `DateInput`, DD/MM/YYYY text with a calendar button, because native date inputs show no keyboard on mobile) → emailed 6-digit OTP (`/verify-email`) → auto sign-in (the signup password is held in memory only, never persisted). Login, forgot/reset password, profile (`/profile`, also holds the email-subscription switch and "My purchases").
- **Cart**: guests keep lines in `localStorage` (`lc_guest_cart`); on sign-in they are merged into the server cart (`POST /cart/merge`, idempotent) and cleared locally only after the server accepts. `RequireAuth` and `state.from` return people to where they were.
- Password rules mirror the server (`src/lib/password.js` ↔ backend `app/core/passwords.py`); keep them in sync.

### Commerce
- Catalog (books, sessions, prices) comes from `GET /catalog`; `src/data/booksData.js` is **display content only** (covers, descriptions). Never trust a price from the browser; the server recomputes totals.
- `src/lib/checkout.js`: server creates the Razorpay order (`/checkout`, `/checkout/session`) → Razorpay window → `/checkout/verify`. The UI shows "paid" only after the server confirms; if verify cannot be reached the Razorpay webhook settles the order server-side and the UI says "payment received, finishing your order".
- Sessions need a preferred date + slot (Singapore time, within 30 days); slots come from `GET /availability`.
- Karmic number (digit sum of the DOB reduced to 1-9, also the book id) lives in `src/lib/karmic.js`; the Books page shows signed-in users their own number from `user.dob`, above the manual calculator.
- Courses and the Old Fart's books: catalog type `course` (and `book-<slug>` ids) deliver a ZIP/PDF like books. Display data is `src/data/coursesData.js` and `booksData.js`; `catalogIdFor()` (`lib/catalog.js`) maps an entry to its server id. Prices live only in the server catalog (migration 0012 set them). Routes: `/courses/:slug`, `/shop` (derived from both data files via `data/shopItems.js`; each item has a `shelf`: books 3-col, courses 2-col, masters = Tantra + Tarot, oldfarts 3-col). Courses are listed only in `/shop`. `comingSoon: true` in booksData hides buy buttons and the detail page (use it for a book whose PDF does not exist yet; none right now). `CertLogos` on `/meditation-breathwork` links the 5 logos to course pages and shows a plain contact line. Covers are static files in `public/covers/` (wide ones are 3:2). Backend files are published by `app.tools.upload_material` (migrations 0008-0015; one item: `--only <id> --migration-out <file>`); items stay inactive until their file is uploaded. The local dev server must run on port 5173 (backend CORS).
- Retreat enquiries: `components/RetreatEnquiryForm.jsx` on `/retreats#enquire` posts to `POST /retreat-enquiries` (server saves it, emails the guest a thank-you and the team a notice). Consent wording must match the backend's `CONTACT_CONSENT_TEXT` / `MARKETING_CONSENT_TEXT`. Never put prices, dates or policies in form or email wording. Admin list/status/notes in `pages/admin/EnquiriesTab.jsx`; "Log an enquiry" records WhatsApp/email/phone ones.
- Mira: `components/MiraWidget.jsx` shows the ElevenLabs voice/chat button (Sharan's ElevenLabs agent, id public, widget script pinned on unpkg) on `/retreats` only, bottom-left, with Mira's face as its avatar (`public/mira/mira-avatar.jpg`), custom labels (`text-contents`), and a navy/gold theme plus her artwork (`public/mira/mira-card.webp`) added inside the widget's shadow root. The theme targets widget 0.28.1 class names: re-check it when bumping the version. Her script, voice and domain allowlist live in the ElevenLabs dashboard, not in this repo; the wording source is `/mnt/project-files/mira/` in the Claude project.
- Visitor tracking: Google Analytics 4 via `src/lib/analytics.js` (Measurement ID in `DEFAULT_GA_ID` or `VITE_GA_ID`; with neither set, nothing loads and no banner shows). Consent Mode: EU/EEA/UK/CH ask first, elsewhere on by default; "No thanks" stops GA entirely; ads storage always off; `/secretadmin` is never tracked. `CookieBanner` asks once, the footer's "Cookie settings" reopens it. Events: `add_to_cart`, `begin_checkout`, `purchase`, `generate_lead` (retreat enquiry, Contact Us WhatsApp form), `newsletter_signup`, `sign_up`, `whatsapp_click`, `email_click`. Never send names, emails, phones or DOBs to `track()`.
- Contact Us FAB (`components/ContactUs.jsx`): saves the person via `POST /contact-leads` (in the background, with consent tick boxes whose wording must match the backend's `CONTACT_LEAD_CONSENT_TEXT` / `MARKETING_CONSENT_TEXT`), then opens WhatsApp as before.
- Lead sources: `src/lib/attribution.js` keeps the first visit's utm tags, referrer host and landing path in `localStorage` (`lc_first_touch`, 90 days) and sends them as `attribution` with sign-up, retreat enquiry, Contact Us and checkout. Never add personal details to it.
- Free reading (NumberSaySo Guide app): the navbar logo (caption "Free Reading - dd/mm/yyyy") opens `/free-reading`, a full-screen page (no navbar/footer/FABs) that frames `public/numbersayso/`. That folder is generated from Sharan's claude.ai artifact "NumberSaySo Guide" by `python3 -I tools/build_numbersayso.py <artifact folder>` (do not hand-edit it; re-run after Sharan updates the artifact). Book chapters are shown in full by Sharan's choice (2026-12-05; `PREVIEW_ONLY` switches to previews). The app posts messages to `FreeReading.jsx`, which saves people who tick its consent box via `POST /contact-leads` with `form: "numbersayso_app"` (consent wording must match backend `NUMBERSAYSO_CONSENT_TEXT`) and tracks `numbersayso_reading` / `numbersayso_buy_book` (reading type and number 1-9 only). Outside claude.ai the AI chat, Claude voices and dictation are off: the guide uses the browser's voices and jumps to the matching topic.
The Gallery's YouTube Shorts row reads `src/data/shorts.js` (add a video id there).
- Components: `components/commerce/` (`AddToCartButton`, `ScheduleModal`, `AuthPrompt`, `BooksGrid`), `pages/Cart.jsx` (recommendations: "People also liked" / "exploring with Sharan Babaji"), `components/BookSession.jsx` (the floating button; signed-out visitors are sent to `/login`).

### Admin (`src/pages/Admin.jsx`, tabs in `src/pages/admin/`)
Personal sign-in: website email + password, then a 6-digit code emailed to that address (`/admin-login/start`, `/verify`) returns an admin token kept in `sessionStorage` and sent as `X-Admin-Token`; the **backend** checks the person's role (owner/admin, stored in Supabase `app_metadata`) on every call. The old shared secret (`X-Admin-Secret`) is offered only while `/admin-login/status` says it is still active (until an owner has signed in personally). Only a 403 with detail `Forbidden` logs the admin out. Tabs: Insights (default; `admin/InsightsTab.jsx` draws `GET /admin/insights` with plain CSS charts, totals only, plus GA4 visitors, Mira's ElevenLabs conversations and WhatsApp chats (Telnyx coexistence: counts and hashed contacts only, never message text or numbers) once their keys are set on the backend), Availability, Bookings, Retreat enquiries, Contact Us leads (`admin/ContactLeadsTab.jsx`), Purchases, Users (set password / delete), Gallery, Retreat photos, Newsletter, Team (owners add/remove admins). `/secretadmin?tab=<id>` opens a tab after sign-in (the new-enquiry email links to `?tab=enquiries`). Images are uploaded to Cloudinary from the browser (`src/lib/cloudinary.js`, unsigned preset) and only the URL is stored in the backend.

### Other
Static marketing pages, Cloudinary-hosted images and backgrounds are unchanged. The public Gallery and Retreats pages read `GET /gallery`. `server/send-whatsapp-thankyou.php` is a leftover WhatsApp thank-you script that is no longer called by the site (porting it into the backend is optional); the old birthday PHP script was replaced by the backend's daily job.

## Gotchas
- Backend contract changes must be made in both repos. The cart/orders/admin response shapes are consumed directly by `src/pages/Cart.jsx`, `src/pages/auth/Profile.jsx` and `src/pages/admin/*`.
- `/checkout/verify` returns `confirmation_email` (`sent_to`, `search_for`, `from`) for orders with a book; `Cart.jsx` shows it so buyers can find the book mail if Gmail files it under Spam/Promotions. The book email subject must keep containing `search_for` (backend `BOOK_SUBJECT_SEARCH`).
- Do not store tokens, the admin token or the admin secret anywhere except where described above.
- Never put a book or course file address (PDF/ZIP URL) in the frontend: the bundle is public. Buyers get expiring `/downloads/...` links from the backend (`pdf_url` in `/orders` and `/checkout/verify`).
- The OTP email is mocked (`EMAIL_MODE=mock`) until Resend is configured on the backend; in mock mode read the code from the backend log.
- Deployment: Vercel serves `dist/` with the SPA rewrite in `vercel.json`. The old cPanel/`dist.zip` path is retired.
