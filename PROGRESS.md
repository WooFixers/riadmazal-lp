# Riad Mazal — New Year's Eve Landing Page Progress

**Project:** Riad Mazal New Year's Eve Landing Page (Next.js App Router)  
**Reference:** `docs/New-Year’s-Eve-in-Marrakech-Riad-Mazal-12-02-2026_02_55_PM.png`, `docs/Riad-mazal-Logo.png`  
**Languages:** English (`en` — default), French (`fr`), Italian (`it`), Spanish (`es`)

---

## Phase 1: Project Setup & Configuration
- [x] Initialize Next.js (App Router, TypeScript, Tailwind CSS) in `d:\Projects\RM-landing`
- [x] Copy/prepare brand assets (`docs/Riad-mazal-Logo.png` -> `public/images/riad-mazal-logo.png`) and fetch Riad Mazal photography from `https://riadmazal.com/` into `public/images/`
- [x] Configure Google Fonts (`Cormorant Garamond` for editorial serif headings + `Plus Jakarta Sans` for body & UI)
- [x] Configure Tailwind theme tokens & CSS variables (forest green `#112E1F`, deep green `#0A1E14`, cream `#F7F4EE`, warm sand `#EAE2D3`, gold/ochre `#C9A45A`)

## Phase 2: Internationalization (i18n) Architecture
- [x] Set up 4-locale routing & dictionary architecture (`en` default, `fr`, `it`, `es`)
  - Static routes for `/`, `/en`, `/fr`, `/it`, `/es`
  - Type-safe translation dictionaries:
    - [x] `src/locales/en.ts` (English — default)
    - [x] `src/locales/fr.ts` (French)
    - [x] `src/locales/it.ts` (Italian)
    - [x] `src/locales/es.ts` (Spanish)
- [x] Language switcher component in header (`EN | FR | IT | ES`)

## Phase 3: Core Layout & Sections
- [x] **Header / Navbar**: Brand logo (`Riad Mazal · Marrakech · Morocco`), section anchor links, language switcher, and `Request a quote →` CTA
- [x] **Hero Section**: `MARRAKECH, MOROCCO` eyebrow, `New Year's Eve, the Marrakech way.` display heading with italic gold accent, 3-night date range summary, gold `Request availability →` button, no-payment reassurance, scroll indicator, and `Riad Mazal Courtyard` badge
- [x] **A Thoughtful Welcome (4-Card Grid)**: Airport transfers, Hammam & massage, Gala dinner, Three nights' accommodation + bottom CTA bar
- [x] **The Three-Night Experience**: Editorial copy, interactive date pills (`Dec 30 — Jan 2`, `Dec 31 — Jan 3`) synced with the inquiry form, `Check availability →` link, and Hammam photo with floating badge
- [x] **Choose Your Stay (Room Options)**: `Double room` (`From €350 / night`, `€1,050 total for 3 nights`) and `Triple & quadruple rooms` (`Custom quote`), with inquiry buttons pre-selecting the booking type in the quote form
- [x] **Make the Whole Riad Your Own (Full Buyout)**: Dark forest green section with 3 included highlights, `Inquire for exclusivity →` CTA, and `€2,000 / night` (`€6,000 total for 3 nights`, up to 19 guests) card
- [x] **A Place to Gather (Bento Photo Grid)**: 4 labeled photo tiles (`Courtyard`, `Rooms`, `Hammam`, `Dining setup`) using Riad Mazal photography
- [x] **Guest Notes (Testimonials)**: 3 guest review cards
- [x] **The Details (FAQs)**: Interactive accordion with 4 expandable questions & localized answers
- [x] **Request Availability & Custom Quote Form**: Interactive form with Check-in dates, Booking type, Number of guests, Full name, Email, WhatsApp/phone, Notes, validation, confirmation state, and WhatsApp direct link (`+212 6 61 14 87 83`)
- [x] **Footer**: Brand mark, package summary, and WhatsApp contact

## Phase 4: Polish, Responsiveness & Verification
- [x] Mobile & tablet responsive layout implementation
- [x] Verify all 4 languages (`en`, `fr`, `it`, `es`) compile and statically generate cleanly
- [x] Run `npm run build` (passed with 0 errors)
- [x] Run `npx eslint src` (passed with 0 errors, 7 `@next/next/no-img-element` warnings)
