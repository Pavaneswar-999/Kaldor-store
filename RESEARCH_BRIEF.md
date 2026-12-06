# KALDOR Atelier — Phase 0 Benchmark Research & Token Extraction

**Prepared for:** KALDOR Atelier (`PRODUCT.md` v1)  
**Research Tools Used:** `firecrawl_scrape` (live markdown + branding extraction), `dembrandt --design-md` (live DOM/CSS computed token extraction via headless Chromium), `context7` (library docs for GSAP React, Lenis, Tailwind CSS v4), and `pexels` MCP (verified photography inventory).

---

## 1. Live Reference Audits

### Reference 1: Rains (`https://rains.com/`)
- **Palette & Surfaces:** Pure white `#FFFFFF` ground, `#10100F` near-black ink, `#555554` muted charcoal, `#E3E3E3` translucent pill CTAs (`rgba(227, 227, 227, 0.52–0.60)`).
- **Typography:** `EuropaGroNr2SH` display (`425.465px` / `245px` campaign scale down to `14px` UI, weights `600`/`700`, tight `0.9–1.02` line-height) + `EuropaGroNr2SB` body (`14px`–`20px`), plus fallback `Open Sans` & `Raleway` webfont calls.
- **Shape & Spacing:** `4px` base grid (`4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `40px`, `56px`, `80px`). Full pill `9999px` buttons (`36px`–`40px` tall), `8px` image containers, `0px` select inputs, hairline dividers `1px solid rgba(16, 16, 15, 0.08)`.
- **Layout Pacing & Card Anatomy:** Stacked full-bleed campaign banners (*Outerwear*, *Winter Layers*, *Winter Accessories*, *Bags*, *Footwear*), split gender portals, and horizontal cross-sell product cards showing thumbnail, title, `"More options"` link, price (`€89,90`), and `"Add to Cart"`.
- **Measured UX / Speed Weaknesses:**
  1. **Multi-Runtime Bloat & Font Waterfall:** Ships jQuery 3.7.1 + Vue 2.7 + Solid + Material Components Web + Splide (`x3`) + Sleeknote popups alongside 20+ external `.woff`/`.woff2`/`.otf` font requests, inflating main-thread JS work and delaying interactive readiness.
  2. **Banner-First Friction:** Shoppers must scroll past multiple full-screen editorial campaigns and dismiss an intrusive multi-step Sleeknote newsletter/SMS modal before seeing filterable technical specs or category inventory.

---

### Reference 2: SEASE (`https://sease.it/en-us`)
- **Palette & Surfaces:** Stark `#FFFFFF` surface, `#000000` ink/primary, `#323334` dark graphite, `#E5E6E6` cool stone surface variant, `1px solid #000000` crisp borders.
- **Typography:** `Montserrat` + `Inconsolata` (`50px` / `40px` / `24px` tracked uppercase headings with `2.4px–4px` letter-spacing, `14px–15px` body), `4px` base spacing, `4px–6px` subtle radii (`40px` button/input height).
- **Layout Pacing & Card Anatomy:** Editorial "Point of View" ski-kit showcase linking out to an external subdomain (`ski.sease.it`), followed by lookbook-paired 3-piece rows (`LOOK 01 URBAN WOMAN` paired with `C-Blazer`, `Amur Vest`, `Aare Pants` — each card listing title, 1-line technical wool/cashmere composition, and price).
- **Measured UX / Speed Weaknesses:**
  1. **Fractured Lookbook Journey (`8.3s` Hydration + External Subdomain):** Lookbook exploration pushes shoppers off-domain to `ski.sease.it` and suffers an `8.3s` SPA hydration settle time across mixed runtimes (jQuery 3.6 + Vue 3.5 + Preact 10 + Swiper `x6` + Klaviyo fonts).
  2. **No Inline Size/Stock Action on Look Cards:** Lookbook-paired piece cards display material copy and price but omit inline size pills, live stock checks, or instant cart addition—forcing extra navigation per garment.

---

### Reference 3: ALMADA LABEL (`https://almadalabel.com/`)
- **Palette & Surfaces:** `#FFFFFF` ground, `#F8F8F8` soft off-white secondary surface, `#17140F` deep warm charcoal accent, `#38302E` espresso secondary accent, `#88847C` warm stone muted labels, `#F3F2F2` hairline rules (`1px`).
- **Typography:** `Henry` (`Regular` & `Italic` serif) paired with `Untitled Sans` (`14px` display/labels down to `10px–11px` micro-copy), `4px` base grid, strict `0px` architectural corners across buttons, inputs, and cards.
- **Layout Pacing & Card Anatomy:** Thin top policy banner (`Duties included. Free shipping over 400$.`), full-bleed seasonal splits (*Winter Wardrobe*, *Occasion Edit*, *Knitwear*, *The Gift Edit*), and minimalist wishlist/cart drawers with inline `"Please, choose size"` validation.
- **Measured UX / Speed Weaknesses:**
  1. **Contrast & Typographic Under-Scaling (`8.3s` Hydration):** Dembrandt recorded `10px–14px` primary typography, muted `#88847C` body text on `#FFFFFF` (failing WCAG 2.1 AA normal-text contrast at ~3.7:1), unstyled `#0000EE` link blue leakage, and an `8.3s` hydration settle delay.
  2. **Opaque Garment Specifications:** Knitwear and outerwear listings rely solely on mood photography without upfront GSM weight, wool gauge, or thermal comfort range, forcing unnecessary PDP clicks to compare warmth.

---

## 2. How KALDOR Atelier Outperforms These Benchmarks

| Weakness Observed in Live Audits | KALDOR Atelier Architectural Solution |
|---|---|
| **Slow Hydration (`8.3s`) & Multi-Framework Bloat** (Rains, SEASE, Almada) | Single React 19 + Vite bundle, locally self-hosted `@fontsource` fonts (zero Google Fonts network waterfall), `React.lazy` route splitting, non-blocking hero paint (`< 1s` LCP without waiting on `/api/v1` calls), Express compression, and `.lean()` indexed MongoDB queries. |
| **Fractured Lookbook-to-Cart Flow** (SEASE external `ski.sease.it`) | In-page interactive **5-Look Runway Stage** on `/` with live `IntersectionObserver`-gated rAF momentum (`p += (target - p) * (1 - Math.exp(-dt * 0.0072))`) synced directly to an **"In This Look" pieces rail** with inline size pickers, wishlist hearts, and one-click **"Add Look to Bag"**. |
| **Opaque Fabric Specs & Low-Contrast Micro-Text** (Almada `#88847C` / `10px`) | Warm Alpine Editorial surface (`#F7F5F0` paper, `#EFECE5` stone, `#151413` ink = 15.8:1 contrast, `#66615B` mid = 5.4:1 WCAG AA pass) paired with `tabular-nums` woven garment spec metadata (`520 GSM`, `100% Extra-Fine Merino`, `-10°C to 5°C`) visible at browse and PDP level. |

---

## 3. Verified Live Docs Summary (`context7`)

- **GSAP React (`/greensock/react`):** Use `useGSAP({ scope: container })` and `contextSafe()` for event-driven animations so all timelines/ScrollTriggers revert cleanly on unmount without memory leaks.
- **Lenis (`/darkroomengineering/lenis`):** Mount `ReactLenis` with `options={{ autoRaf: false }}` driven via `gsap.ticker.add((time) => lenis.raf(time * 1000))`, `gsap.ticker.lagSmoothing(0)`, and `ScrollTrigger.update` via `useLenis`, honoring `prefers-reduced-motion`.
- **Tailwind CSS v4 (`/tailwindlabs/tailwindcss.com`):** Use `@tailwindcss/vite` in `vite.config.ts` and declare all KALDOR Warm Alpine Editorial tokens (`--color-*`, `--font-*`, `--ease-*`) inside `@theme` in `client/src/index.css` (no legacy `tailwind.config.js`).

---

## 4. Verified `pexels` Media Inventory (Zero Guessed URLs)

All photography candidates below were returned directly by `pexels_search_photos` (`portrait` orientation, high-resolution, ready for local WebP download/optimization or `image-generator` studio consistency in `client/public/images/`):

- **Lookbook Portraits & Outerwear (`minimalist luxury winter coat fashion editorial portrait`, `winter wool overcoat puffer jacket fashion studio`):**
  - `11065063` (Beige overcoat against minimalist wall, `1748x2617`)
  - `33772512` (Long architectural trench/overcoat, `4480x6720`)
  - `30721037` (Brown wool coat editorial against neutral backdrop, `6264x7830`)
  - `31529647` (Beige overcoat editorial, `3745x5617`)
  - `19487839` (Gray wool overcoat studio, `2527x3538`)
  - `7026778` (Gray technical puffer detail, `2333x3500`)
  - `10820119` (White alpine puffer & cap, `3673x5510`)
  - `16166721` (Menswear dark winter coat architectural walk, `3599x5998`)
- **Merino Knitwear (`beige knit wool sweater studio fashion`):**
  - `7794265` (Beige ribbed knit collar close-up, `2667x4000`)
  - `11393115` (Ivory turtleneck & stone hat warm editorial, `6800x8500`)
  - `28669447` (Warm camel/oatmeal knit portrait, `3857x5785`)
  - `14641438` (Folded neutral wool sweater stack, `4000x6000`)
  - `5010655` (Minimalist gray studio knitwear portrait, `3456x5184`)
  - `6996083` (Warm espresso knitwear close crop, `4160x6240`)
- **Heavyweight 520 GSM Hoodies (`oversized heavyweight hoodie minimalist fashion`):**
  - `16982868` (Oversized cedar/brown hoodie studio, `4480x6720`)
  - `16982847` (Oversized brown hoodie neutral backdrop, `4480x6720`)
  - `16982942` (Stone/oat hoodie studio, `4480x6720`)
  - `30257616` (Menswear oversized concrete-gray hoodie, `4672x7008`)
  - `16982805` (Warm taupe hoodie white studio, `4480x6720`)
  - `6995863` (Heavyweight heather-gray hoodie studio, `4160x6240`)
  - `6311644` (Charcoal/black hoodie studio back drape, `3840x5760`)
  - `7479818` (Sandstone oversized hoodie studio, `3840x5760`)
- **Balaclavas, Monkey Caps & Cold-Weather Accessories (`winter knit beanie balaclava wool scarf portrait`, `knit wool scarf winter gloves minimalist fashion`):**
  - `40447715` (Knit balaclava & earthy wool scarf in winter forest, `2832x4240`)
  - `7496156` (Slate gray thermal knit cap portrait, `3893x5839`)
  - `15127373` (Knit cap & wrapped wool scarf close-up, `5412x6765`)
  - `6246632` (Knitted winter cap & scarf outdoor portrait, `3456x5184`)
  - `28357490` (Black thermal balaclava portrait, `3024x4032`)
  - `19522590` (Woolen knitted mittens close-up, `3712x5568`)
  - `19522595` (Knitted winter gloves & scarf texture, `3712x5568`)
  - `19522571` (Heavyweight winter scarf editorial, `3712x5568`)


---

## 5. Motion & Pacing References (`fieldday` & `snugwrld`)

### Reference 4: Field Day (`https://smartduke.studio/templates/fieldday`)
- **Patterns Verified:** GSAP `ScrollTrigger` + `Flip` paired with Lenis smooth scroll (`gsap.ticker` driving Lenis), monumental photo-filled display typography (text acting as a viewport mask over garment photography), and animated `/shop` category filter transitions via `Flip.getState` → state update → `Flip.from`.
- **KALDOR Adaptation:** Apply GSAP `Flip` to `/shop` category filter transitions, Lenis silk scroll + `clip-path` curtain reveals, and an edge-to-edge monumental `KALDOR` textile photo-filled wordmark inside the obsidian (`#151413`) **Footer Takeover Curtain Reveal** (re-skinned strictly in KALDOR Warm Alpine Editorial tokens).

### Reference 5: Snug Wrld (`https://snugwrld.netlify.app/`)
- **Patterns Verified:** Front/side hover image crossfade (`-front.webp` / `-side.webp`) across studio product cards and a continuous kinetic marquee ticker (`IT'S US, NEVER THEM • NEW DROPS • ...`) anchoring rhythm between sections.
- **KALDOR Adaptation:** Studio `aspect-[4/5]` front/hover crossfade on `#EFECE5` stone cards plus one restrained monochrome fabric-spec marquee (`520 GSM LOOPBACK · 100% EXTRA-FINE MERINO · FREE SHIPPING OVER $150 · CODE WINTER10`).
