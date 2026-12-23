# AGENT PROMPT: Rooftop Solar Installer with Savings Calculator and Survey Booking

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `solar-rooftop/`. Write every file **inside this same folder**. Do not create another project folder.

```
solar-rooftop/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise this theme (brand, colours, data, WhatsApp)
├── index.html          # landing (hero, calculator, systems, process, projects, reviews, footer)
├── system.html         # system details (reads ?id=...) with what's included and warranty
├── survey.html         # rooftop survey booking → WhatsApp
├── policy.html         # privacy, terms, warranty and survey policy (tabs)
└── assets/
    ├── CREDITS.md      # source + licence of every online image/video used
    ├── css/style.css   # design tokens (CSS variables), motion, animations
    ├── img/            # fallback SVGs, logo, favicon
    └── js/
        ├── config.js   # brand, WhatsApp number, tariffs, storage keys (EDIT HERE ONLY)
        ├── data.js     # systems, projects, process steps, FAQs, coverage areas
        ├── calc.js     # savings + system size calculator (shared module)
        ├── app.js      # landing UI (calculator, filters, counters)
        ├── system.js   # system detail page logic
        └── survey.js   # survey booking form + WhatsApp message
```

## Goal
A confident, technical-but-friendly **rooftop solar** site for Bangladesh homes, shops and small factories. Visitors estimate a suitable system size from their monthly bill or roof area, see indicative generation, bill offset and payback numbers, compare on-grid/hybrid/off-grid packages, and book a **free rooftop survey** that sends the full details on WhatsApp. Every figure is labelled an estimate; there is no live solar monitoring, net-metering portal or payment gateway, and no claim of guaranteed savings.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default blue, no everything-centred layouts, no same-size card grids everywhere). Use asymmetric layouts, overlapping elements, bold type moments and generous whitespace.
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN loads its config) **and** as CSS variables in `style.css`, so a buyer can rebrand the whole theme by changing a few values.
- **Typography.** Maximum two font families. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7) on body text, max ~70 characters per line.
- **Spacing and depth.** 8px spacing rhythm, consistent radius, layered soft shadows, subtle borders. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states too.
- **Micro-interactions.** Animated counters for kW, taka and CO₂, a light sweep across the hero panel, button press feedback, image fade-in, smooth drawer and accordion, animated toasts. Animate only `transform` and `opacity`, 150–600ms, custom easing (`cubic-bezier(.22,1,.36,1)`), parallax through `requestAnimationFrame`.
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom action bar on the system page, 44px minimum tap targets, no horizontal scroll at 360px.
- **Real content.** No lorem ipsum. Realistic Bangladesh-context copy, load-shedding references, DISCOM bill bands, prices (৳) with Bangladeshi grouping (`৳1,25,000`).
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts look and behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags, favicon (SVG), and JSON-LD (`LocalBusiness` + `Service`) structured data.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawer and modals, `Esc` closes overlays, `aria-live="polite"` on calculated results, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries. Lazy-load images, set `width`/`height` to avoid layout shift, size CDN images through URL parameters.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- The palette in the design direction defines this theme's **default** mood. Design the other theme as a true counterpart with the same identity (same accent hues, tuned for contrast). It must not be a simple colour inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`<prefix>.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, glass panels, shadows, borders, photo overlays and gradients, panel illustrations, form fields, focus rings, calculator readouts and mini charts, toasts, drawer, WhatsApp bubble, footer and the logo.

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools, no chart library.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: "Sora" or "Space Grotesk" for headings, "Inter" for body, "Hind Siliguri" for Bangla words.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).

## Proven patterns to reuse (reference themes)
Reviewed themes in this kit already solve the shared mechanics well: `ev-charging/` and `broadband-isp/` in this repo (branch `main`). **Learn the patterns, do not copy their look, copy or brand.**
- **One config module** read everywhere (`CONFIG`), so the buyer edits one file.
- **Estimator module** that returns `{ ok, value, breakdown, notes }` and is rendered by small pure functions, so results can be checked by hand.
- **Event delegation with data attributes** (`data-size`, `data-reset`, `data-open-drawer`) on `document`, so dynamically rendered cards work without re-binding.
- **Safe storage:** versioned keys (`sl.calc.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated before use.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper.
- **Forms:** 16px input text on mobile, correct `type`/`inputmode`/`autocomplete`, Bangladesh district `<select>`, inline errors in one error box that scrolls into view.
- **Overlays:** drawer/modal/menu share one scrim, lock body scroll while open, return focus to the trigger, `Esc` closes the top one.

## Images and video assets (important)
- Use **copyright-free CDN assets** loaded straight from their source, never downloaded: Unsplash (`images.unsplash.com`), Pexels (`images.pexels.com`, `videos.pexels.com`), Pixabay (`cdn.pixabay.com`). Avatars from Unsplash portraits or `i.pravatar.cc`.
- **Every asset must match its context.** Hero shows roof-mounted panels under a clear sky; the process section shows installers in helmets on a tin roof; the survey section shows a technician measuring a rooftop; project cards show real residential/shop rooftop arrays, not desert solar farms.
- Add size parameters (`?w=900&q=80&auto=format&fit=crop`). Confirm each URL loads before shipping.
- Every `<img>` needs `alt`, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`.
- List every asset in `assets/CREDITS.md` (URL, source, subject, licence).

## Design direction: "Sun Harvest"
- Mood: warm, engineered, optimistic. Sand `#F6F1E4`, deep charcoal-green `#12211B`, panel navy `#1B3A57`, solar amber `#F2A93B` (primary), leaf `#4E8A5E`, hairlines `#E2D9C6`.
- Signature motif: a thin **sun arc** line behind headings, a CSS panel-grid texture as an accent, and strong numeric typography for kW and ৳ figures.
- **Hero signature:** split layout — left: headline, monthly-bill input and a live "your suggested system" chip; right: a tilted panel card with a floating generation badge and an amber glow.
- Cards stay quiet: hairline border, 16px radius, one soft shadow, a small schematic diagram instead of a photo on system cards.

## Pages and functionality
### `index.html`
1. Navbar: Home, Systems, Calculator, Projects, Process, Contact, theme toggle and a WhatsApp CTA.
2. Hero with the calculator teaser and two CTAs (Calculate my system, Book a free survey).
3. **Savings calculator panel** (the centrepiece): tabs for "From monthly bill" and "From roof area"; inputs (monthly bill in ৳, roof area sq ft, roof type, backup needed); outputs — suggested kW, panel count, roof area needed, indicative monthly generation (units), bill offset %, estimated payback in years, CO₂ avoided. Show the formula in small text under the result plus a visible "estimate only" note. Validate non-negative numbers and handle empty/zero/absurd values with a friendly message, never NaN.
4. System packages grid: on-grid, hybrid, off-grid cards with kW, panel count, inverter, battery (if any), price band from data, "what's included" and a details link.
5. Filter chips (segment: home / shop / agriculture, backup: yes / no) with a designed empty state and reset.
6. Process timeline (survey → design → net-metering guidance → install → handover → service) with realistic durations.
7. Projects strip: 3–4 rooftop case cards with kW, location, monthly saving estimate.
8. Trust strip: warranty terms (panel, inverter, workmanship), net-metering guidance note, service coverage, team credentials placeholder.
9. FAQ accordion (roof space, load-shedding, net metering, dust, battery life, financing), reviews, service-area list, big footer.

### `system.html?id=...`
- Unknown id gets an accessible not-found state with links back.
- Hero: system name, kW, segment badge, price band, monthly generation estimate, key specs table (panels, inverter, mounting, battery, warranty).
- Tabs: Overview, What's included, Specs, Warranty, FAQ. An "Estimate for my bill" shortcut pre-fills the calculator.
- Financing note written as "indicative, subject to bank approval" — no invented rates.
- Related systems plus a sticky mobile bar (Book survey, WhatsApp).

### `survey.html`
- Three steps on one page: (1) location & roof details (district, area, roof type, shadow-free area, building height), (2) usage & goal (monthly bill, backup need, timeline), (3) contact details.
- Live summary card reflecting every choice, with the calculator's suggested kW carried over via `sessionStorage` when available.
- Validation with inline errors and a consent checkbox for being contacted.
- Submit opens an encoded WhatsApp message; success screen shows the reference ID and an optional "Save my details" (local only).
- No payment, no confirmed installation date, no promise of subsidy approval.

### `policy.html` and `README.md`
- `policy.html`: tabbed sections (Privacy, Terms, Warranty, Survey & installation policy) linkable by hash (`policy.html#warranty`).
- `README.md`: file structure, how to change brand/colours/fonts/WhatsApp, tariff assumptions in `config.js`, how to edit systems and projects, how to replace images, deploy notes.

## Data and config
```js
// data.js
systems: [{ id, name, kw, segment, backup, panels, inverter, battery, priceFrom,
            monthlyUnits, roofSqft, warranty: { panels, inverter, workmanship },
            includes: [], image }]
projects: [{ id, title, location, kw, monthlySaving, image, note }]
process: [{ step, title, text, duration }]
faqs: [{ q, a }]
areas: ["Dhanmondi", "Mirpur", "Uttara", ...]
```
```js
// config.js — the owner edits only this
const CONFIG = {
  brand: { name: "YOUR SOLAR CO.", tagline: "Rooftop solar, properly sized" },
  refPrefix: "SL",
  whatsappNumber: "8801XXXXXXXXX",
  currency: "৳",
  tariff: { perUnit: 9.5, sunHoursPerDay: 4.2, systemLoss: 0.18 }, // indicative only
  calculator: { minBill: 500, maxBill: 200000, sqftPerKw: 100 },
  storageKeys: { survey: "sl.survey.v1", calc: "sl.calc.v1", theme: "sl.theme.v1" }
};
```
Never hardcode these values elsewhere. Label every derived number as an indicative estimate and keep the assumptions visible.

## WhatsApp message shape
```text
☀️ ROOFTOP SURVEY REQUEST — Ref: SL-...
👤 Name: ... · 📞 ... · 📍 District/Area: ...
🏠 Roof: ... · Shadow-free area: ... sq ft · Height: ...
🔌 Suggested system: ... kW (bill ৳.../month)
🔋 Backup needed: ... · 🗓️ Preferred visit: ...
🧮 Estimate shown: ... units/month · payback ~... yrs
📝 Note: ...
```
Only open `wa.me` after the visitor chooses to continue; skip blank optional fields; keep the encoded text under ~1,800 characters. Add a floating WhatsApp bubble on every page that never overlaps back-to-top, toasts or the mobile sticky bar.

## Quality checklist
- [ ] All files inside `solar-rooftop/`; works by opening `index.html`; no console errors.
- [ ] Calculator returns correct, labelled estimates in both modes and handles 0, empty, huge and non-numeric input.
- [ ] No guarantee of savings, subsidy, net metering or payback is presented as certain.
- [ ] Filters, tabs, accordion, form validation and the summary card all work by keyboard.
- [ ] Both themes polished; toggle saved across pages; no flash; system preference respected.
- [ ] Images match context, load, have fallbacks and complete credits.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll.

## Output
Build in this order: `index.html` → `system.html` → `survey.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing systems, tariff assumptions, contact details and WhatsApp.
