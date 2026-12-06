# KALDOR Atelier — Unified Design System & Architectural Spec (`DESIGN.md`)

**Brand:** **KALDOR** (*KALDOR ATELIER — Cold-Weather Knitwear & Heavyweight Essentials*)  
**Aesthetic Thesis:** *Warm Alpine Editorial* — tactile winter garment craft rendered with Swiss architectural precision, `1px` hairlines, zero-radius structural cuts, and specification-led transparency (`520 GSM`, `100% Extra-Fine Merino`, thermal ratings).  
**Sources:** `PRODUCT.md` (v1), `.impeccable/config.json` (`buildPath: "comp"`), `RESEARCH_BRIEF.md`.

---

## 1. Color System (Warm Alpine Editorial)

### Storefront Palette (`/` , `/shop`, `/product/:slug`, `/checkout`, `/track`)
| Token | Hex | Role & Usage | Contrast Check (WCAG 2.1 AA) |
|---|---|---|---|
| `--paper` | `#F7F5F0` | Primary page ground & reading canvas | Base ground |
| `--surface` | `#EFECE5` | Studio card backdrops (`aspect-[4/5]`), drawer panels, woven label fields | Subtle tonal step from `--paper` |
| `--white` | `#FFFFFF` | Elevated input fields, sticky header scrolled state, modal surfaces | Clean lift |
| `--ink` | `#151413` | Primary typography, primary CTAs, `::selection` ground, active states | **16.8:1** on `#F7F5F0`, **15.4:1** on `#EFECE5` |
| `--mid` | `#66615B` | Secondary copy, spec metadata, uppercase labels, navigation muted state | **5.6:1** on `#F7F5F0`, **5.1:1** on `#EFECE5` (AA Pass) |
| `--dim` | `#9E978E` | Decorative-only ticks, disabled/sold-out strikethrough states, inactive dots *(never used for readable body/label text)* | Non-text / disabled ornament only |
| `--line` | `#DFDAD0` | `1px` architectural hairlines, table/rail rules, bento dividers | Subtle 1px structural grid |
| `--cedar` | `#9E5A38` | Single warm brand accent: active look indicator, `$150` shipping threshold progress, low-stock alert, hover highlight | **4.8:1** on `#F7F5F0`; `#FFFFFF` text on `#9E5A38` = **4.9:1** (AA Pass) |
| `--pine` | `#253831` | Deep winter editorial secondary surface (confirmation badges, delivered state, garment spec tags) | **12.2:1** (`#F7F5F0` on `#253831`) |

### Admin Studio Palette (`/admin`)
| Token | Hex | Role |
|---|---|---|
| `--admin-rail` | `#111110` | Fixed `240px` left navigation rail (`#F7F5F0` text, `#2A2826` hairline dividers, `#9E5A38` active bar) |
| `--admin-canvas` | `#F9F8F5` | Main operational workspace |
| `--admin-card` | `#FFFFFF` | KPI & table surfaces with `1px solid #DFDAD0` and zero drop-shadow bloat |

### Global Micro-Details
- `::selection`: `background: #151413; color: #F7F5F0;`
- Scrollbars: `6px` slim track (`#EFECE5`) with `#9E978E` thumb (`#66615B` on hover).
- Focus Rings: `outline: 2px solid #9E5A38; outline-offset: 2px;` on `:focus-visible`.
- Corner Radius Discipline: `0px` architectural square corners on product frames, primary buttons, drawers, and spec tables; `9999px` reserved strictly for color swatches, status dots, and the single `BAG (n)` / `FREE SHIPPING` progress pill.

---

## 2. Typography Stack (100% Local `@fontsource`)

Zero Google Fonts CDN waterfall—fonts are bundled locally in Vite via `@fontsource` so first paint has zero FOUT/FOIT network delay:

| Role | Package & Family | Weight & Stretch | Tracking & Features | Usage |
|---|---|---|---|---|
| **Display** | `@fontsource-variable/archivo` (`Archivo Variable`) + `@fontsource/instrument-serif` | `600–700`, `font-stretch: 118%` (`Instrument Serif` italic `400` for editorial look titles) | `-0.03em` to `-0.04em` | Hero runway headlines, section titles, category bento headers |
| **Body & UI** | `@fontsource-variable/inter-tight` (`Inter Tight Variable`) | `400`, `500`, `600` | Body `0em`; uppercase micro-labels `0.14em–0.18em` | Navigation, product descriptions (`55ch–65ch` measure), forms, modals |
| **Technical Mono** | `@fontsource-variable/jetbrains-mono` (`JetBrains Mono Variable`) | `400`, `500` | `font-variant-numeric: tabular-nums` | Prices (`$125`), GSM (`520 GSM`), thermal ratings (`-10°C to 5°C`), look counter (`01 / 05`), order codes (`KLD-2026-4821`), Admin KPIs |

### Fluid `clamp()` Type Scale
- `--text-hero`: `clamp(2.5rem, 4.4vw, 4.75rem)` (`line-height: 0.96`, `-0.035em`)
- `--text-h2`: `clamp(1.75rem, 2.8vw, 2.75rem)` (`line-height: 1.04`, `-0.025em`)
- `--text-h3`: `clamp(1.25rem, 1.6vw, 1.625rem)` (`line-height: 1.15`, `-0.015em`)
- `--text-body`: `clamp(1rem, 1.05vw, 1.0625rem)` (`16px` mobile floor, `line-height: 1.55`)
- `--text-micro`: `0.75rem` (`12px`, uppercase, `letter-spacing: 0.16em`, `font-weight: 500`)

---

## 3. Spatial Grid, Fluid Stage & Motion Math

- **Spacing Scale:** `8pt` base rhythm (`4px` micro, `8px`, `16px`, `24px`, `32px`, `48px`, `64px`, `96px`), container max-width `1440px`, `1px solid #DFDAD0` architectural dividers.
- **Desktop Runway Stage Unit (`> 820px`):**
  ```css
  --u: min(calc(100vw / 1600), calc(100vh / 900));
  ```
  Below `820px`, `--u` collapses cleanly and the runway switches to a native horizontal CSS scroll-snap strip paired with an inline/bottom-sheet piece drawer (`min-h-[100dvh]` safe viewport).
- **Approved Easing Curves:**
  - `--ease-silk: cubic-bezier(0.16, 1, 0.3, 1)` (curtain reveals, image crossfades, hover rises)
  - `--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1)` (cart badge pop, checkmark confirmation)
  - `--ease-sheet: cubic-bezier(0.32, 0.72, 0, 1)` (slide-over cart drawer, bottom size sheet, admin editor)

---

## 4. Signature Interactive Winter Lookbook Hero

1. **Split Stage Topology:**
   - **Left / Center Stage (~66% desktop width):** Interactive 5-look winter runway carousel (`LOOK 01`–`05`) inside `min-h-[calc(100dvh-72px)]`, non-blocking initial paint (renders immediately from preloaded local WebP hero assets without waiting on `/api/v1` calls).
   - **Right Rail (`380px–420px`, `1px` left border `#DFDAD0`):** Synced **"IN THIS LOOK"** panel displaying the current look's rolling `tabular-nums` counter (`01 / 05`), editorial thermal caption, the 2–3 garments worn in that look (thumbnail on `#EFECE5`, title, GSM/material tag, whole-dollar price, inline `S M L XL` quick-size pills, wishlist heart), and a full-width `#151413` **`ADD LOOK TO BAG`** action.
2. **rAF Physics & Input Choreography:**
   - Single `IntersectionObserver`-gated `requestAnimationFrame` loop pauses automatically when the hero scrolls offscreen (`0%` idle CPU).
   - Continuous float `p` (`0..4` across 5 looks) eases toward `target`:
     ```ts
     p += (target - p) * (1 - Math.exp(-dt * 0.0072));
     ```
   - Supports pointer drag, mouse-wheel horizontal/vertical snap with a `150ms` settle timer, keyboard `ArrowLeft`/`ArrowRight` navigation, and click-to-focus on neighboring depth-scaled looks (`translate3d` + `scale` + subtle opacity/blur only—zero layout property writes).
   - **Custom Desktop Inertia Cursor Ring:** `36px` hairline `#151413` ring (`x += (tx - x) * 0.22`) showing `DRAG` / `LOOK` on stage hover; strictly disabled on touch pointers (`(pointer: coarse)`) and when `prefers-reduced-motion: reduce` is active.
   - **Reduced Motion Parity:** Under `prefers-reduced-motion: reduce`, `p` snaps instantaneously (`p = target`), cursor ring is hidden, and transitions resolve via instant opacity.

---

## 5. Bespoke `<KaldorLogo />` SVG System & Favicon

### A. Monogram Emblem (`24×24` Geometric Grid)
An architectural `K` engineered on a strict 24-unit grid with zero organic curves—combining a solid structural vertical rib (`4.5`–`7.5`) with a `1.5`-unit knit-rib notch and two chamfered `45°` split chevron arms separated by a `1.5`-unit optical aperture:

```xml
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <!-- Structural vertical stem with knit-rib center notch -->
  <path d="M4.5 3H7.5V10.75L6.5 12L7.5 13.25V21H4.5V3Z" fill="currentColor" />
  <!-- Upper alpine chevron arm -->
  <path d="M16.2 3H19.7L11.2 12.1L8.9 10.1L16.2 3Z" fill="currentColor" />
  <!-- Lower split structural leg -->
  <path d="M11.6 11.4L19.8 21H16.1L9.4 13.1L11.6 11.4Z" fill="currentColor" />
</svg>
```

### B. 3 Lockup Variants
1. **`mark` (`24×24` / `32×32`):** Standalone architectural `K` monogram for favicon, mobile compact header, and Admin Studio rail badge.
2. **`wordmark` (Header & Auth):** `22px` `K` monogram + `12px` optical gap + `KALDOR` in `Archivo Variable` (`font-weight: 700`, `letter-spacing: 0.24em`) with optional `ATELIER` `9px` `JetBrains Mono` sub-caption (`letter-spacing: 0.28em`, `#66615B`).
3. **`label` (Woven Garment Label Motif):** `1px solid #151413` rectangular woven tag (`#EFECE5` ground) with 4 corner stitch tick marks (`4px` hairlines), `KALDOR` lockup, and `JetBrains Mono` spec strip (`520 GSM · LOT 04 · ALPINE ARCHIVE`) placed on PDP spec sheets, order tracking receipts, and footer.

### C. Favicon (`client/public/favicon.svg`)
`32×32` solid `#151413` background (`0px` corners) with the `#F7F5F0` KALDOR monogram scaled cleanly inside a `6px` safe inset.

---

## 6. Free `shadcn` Registries (`client/components.json`)

Configure `client/components.json` with 100% free open-source registries only:
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "tailwind": {
    "css": "src/index.css",
    "baseColor": "stone",
    "cssVariables": true
  },
  "registries": {
    "@watermelon": "https://registry.watermelon.sh/r/{name}.json",
    "@kokonutui": "https://kokonutui.com/r/{name}.json",
    "@react-bits": "https://reactbits.dev/r/{name}.json",
    "@aceternity": "https://ui.aceternity.com/registry/{name}.json",
    "@magic-ui": "https://magicui.design/r/{name}.json",
    "@animate-ui": "https://animate-ui.com/r/{name}.json",
    "@motion-primitives": "https://motion-primitives.com/r/{name}.json",
    "@fancy": "https://fancycomponents.dev/r/{name}.json",
    "@commercn": "https://commercn.com/r/{name}.json"
  }
}
```
*Rule:* Pull only lightweight primitives (e.g., command search dialog, accessible sheet/drawer, toast, hairline accordion) and restyle 100% of surfaces to Warm Alpine Editorial tokens (`#F7F5F0`, `#EFECE5`, `#151413`, `#DFDAD0`, `0px` corners).

---

## 7. Verified Media & Studio Asset Plan (`client/public/images/`)

Zero guessed external URLs. Every asset is either downloaded & compressed to local WebP from the verified `pexels` IDs in `RESEARCH_BRIEF.md`, or generated via `image-generator` with a unified `#EFECE5` warm-stone studio lighting brief:

- **5 Runway Lookbook Portraits (`/images/look-01.webp` … `/images/look-05.webp`):**
  - *Look 01 (Cedar Heavyweight Layering):* Verified Pexels `16982868` / studio-matched editorial portrait (520 GSM Cedar Hoodie under wool coat).
  - *Look 02 (Merino Rib & Balaclava):* Verified Pexels `40447715` (Knit balaclava & earthy wool outerwear).
  - *Look 03 (Architectural Wool Overcoat):* Verified Pexels `11065063` (Beige double-faced wool coat against minimalist stone wall).
  - *Look 04 (Monochrome Technical Shell):* Verified Pexels `33772512` (Dark tailored winter shell coat).
  - *Look 05 (Ivory Merino & Headwear):* Verified Pexels `11393115` (Ivory merino turtleneck & stone cap).
- **18 Studio Product Photos (`/images/prod-01.webp` … `/images/prod-18.webp` + secondary hover angles):**
  - Sourced directly from the 30+ verified Pexels IDs logged in `RESEARCH_BRIEF.md` (Categories: `hoodies` [4], `sweaters` [4], `headwear` [4], `outerwear` [4], `accessories` [2]) and/or harmonized onto `#EFECE5` warm stone backdrops via `image-generator` where unified studio framing strengthens the `aspect-[4/5]` catalog grid. Every image embeds explicit `width` and `height` (`800x1000`, `4:5` ratio) to eliminate CLS (`0.00`).


---

## 8. Gate 1 Approved Refinements & Signature Motion Upgrades

### 1. Surgical Hero Comp Polish
- **Header Search:** Render clean `SEARCH` (with subtle search icon) instead of `SEARCH (Ctrl+K)` in the top nav; `Ctrl+K` / `Cmd+K` silently opens the Command Search modal.
- **Center Runway Frame:** Remove heavy drop shadow around the active runway portrait; use crisp borderless studio framing or a subtle `1px solid #DFDAD0` hairline.
- **Right Rail Hairlines:** Strict `0px` square corners and clean `1px solid #DFDAD0` horizontal dividers between garment rows (no rounded inner card boxes).

### 2. Signature Motion Architecture (Warm Alpine Editorial Tokens Only)
- **Footer Takeover Curtain Reveal:** `<main>` uses `position: relative; z-index: 10; background: var(--paper)` so scrolling to the bottom lifts `<main>` cleanly to reveal a full-viewport sticky obsidian (`#151413`) Footer Takeover (`position: sticky; bottom: 0; z-index: 1`) with an edge-to-edge monumental `KALDOR` display wordmark (subtle GSAP ScrollTrigger y-parallax + textile photo-fill mask), working utility modals (Size & Fit Guide, Materials & Care, Shipping & Returns), newsletter signup, woven archive label, and Demo Admin link. Gracefully falls back to static flow below `768px` and under `prefers-reduced-motion: reduce`.
- **Silk Scroll + GSAP Flip + Monochrome Spec Ticker:** Lenis silk scroll synced to `gsap.ticker`, `clip-path` curtain image reveals, GSAP `Flip` category transitions on `/shop`, and one quiet monochrome fabric-spec marquee (`520 GSM LOOPBACK · 100% EXTRA-FINE MERINO · FREE SHIPPING OVER $150 · CODE WINTER10`).
- **Atelier Archive Editorial Photo Trail (Home Section Only):** One dedicated interactive *Atelier Archive* band on `/` with a GPU-composited desktop cursor photo trail (capped at 6 preloaded local WebP editorial shots, auto-fading, strictly disabled on coarse/touch pointers and `prefers-reduced-motion: reduce`; never mounted on `/shop`, `/checkout`, or `/admin`).
- **Restrained Frosted Glass Accent:** Subtle frosted/liquid-glass surface strictly on the scrolled sticky header bar and the desktop runway inertia cursor ring—nowhere else.

### 3. Multi-Viewport Responsiveness Matrix
- Verified across **Mobile (`375px–430px`)**, **Tablet (`768px–1024px`)**, **Laptop (`1280px–1440px`)**, and **Desktop PC (`1920px+`)**: `min-h-[100dvh]`, `max-w-[1440px]` centered ultrawide containment, `<= 820px` compact mobile header + slide-out drawer + horizontal scroll-snap runway + bottom size sheet (`min-h-[44px]` touch targets) + full-width cart drawer + zero horizontal overflow.


---

## 9. Runway Lookbook Architecture & Zero-Box Cutout System (Approved Update)

### A. Seamless Cutout Models & Flat-Lay Garments (`mix-blend-mode: multiply`)
- **5 Runway Models (`/images/runway-01.webp` … `runway-05.webp`):** Full-body editorial winter models (head-to-shoes completely visible) photographed on a **pure solid `#FFFFFF` seamless studio backdrop** (zero floor gradients or edge shadows). Rendered with `mix-blend-mode: multiply` over `--paper` (`#F7F5F0`) with a subtle CSS radial shadow beneath the shoes so models float cleanly without rectangular boxes.
- **Isolated Flat-Lay / Ghost-Mannequin Pieces (`/images/flat-01.webp` …):** Rendered with `mix-blend-mode: multiply` inside the right rail and product cards on `#EFECE5`/`#F7F5F0`.

### B. Obsidian Top Bar & Ticket-Notched Header
- Full-width `#151413` sticky bar (`60px` desktop / `56px` mobile):
  - Left: `#F7F5F0` `<KaldorLogo variant="wordmark" />`
  - Center: Uppercase navigation (`THE LINE`, `SHOP`, `HEADWEAR`, `TRACK ORDER`) with crisp `1px` active underline
  - Right: Clean `SEARCH` button (`Ctrl+K` / `Cmd+K` modal), `ACCOUNT` link, and **cedar `#9E5A38` ticket-notched `BAG [n]` pill** (CSS radial corner notches).

### C. Split Runway Stage (`LINE` | `LINE-UP`) + Left Spec Ledger
- **Top-right toggle:** `LINE` | `LINE-UP`:
  - `LINE`: All 5 cutout models positioned along an angled `2px` `#9E5A38` cedar perspective line receding into depth blur (`transform`, `opacity`, `filter: blur()`), animated by our single `IntersectionObserver`-gated rAF loop `p += (target - p) * (1 - Math.exp(-dt * 0.0072))` with drag, wheel snap (`150ms`), keyboard arrows, and click-to-focus.
  - `LINE-UP`: Isolates the active look front-and-center at dramatic full editorial scale.
- **Left Editorial Column:** Architectural 2-line headline + `1px` hairline `JetBrains Mono` spec ledger (`COLLECTION · AW26`, `THERMAL · ...`, `PIECES · ...`, `LOOK TOTAL · $...`) + oversized look index (`01`–`05`), look title, and `<` | `Notched ADD FULL LOOK` | `>` control bar.

### D. Right Rail: Flat-Lay Pieces ↔ `<AtelierReceipt />` Toggle
- **Pieces State:** Stacked `01`, `02`, `03` cells separated by `1px solid #DFDAD0` hairlines with borderless `mix-blend-mode: multiply` flat-lay garments, inline `S M L XL` size buttons, whole-dollar price, `+ ADD` cedar button, and **`VIEW LOOK TICKET`** trigger.
- **Perforated Atelier Ticket (`<AtelierReceipt />`):** Sawtooth radial-masked ticket on `#FFFFFF`/`#F7F5F0` with `KALDOR ATELIER · TICKET · DROP 04`, cedar-framed **`No. 01`** badge, dashed monospace rules, `tabular-nums` itemized pieces + selected sizes + checkmarks, automatic `FULL LOOK -10%` (`WINTER10`) discount row, bold `TOTAL`, full-width notched obsidian **`Add full look to bag`** CTA, `BACK TO THE LINE` toggle, and a **pure-SVG deterministic barcode**. Reused on `/track/:orderNumber` with working Download Receipt export.
