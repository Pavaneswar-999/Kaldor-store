# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Strict MERN stack (React 19, Vite, Tailwind CSS 4, Node.js, Express, MongoDB) using 100% free open-source tools and libraries only. Configured for local development with Node/Express + MongoDB via `.env`, and structured for cloud deployment (Vercel or Cloudflare Pages CDN frontend + MongoDB Atlas).

## Users

- **Primary shoppers:** Design-conscious winter apparel shoppers (ages 20–38) browsing, comparing garment specifications (GSM weight, extra-fine merino composition, thermal rating), and buying heavyweight hoodies, knit sweaters, balaclavas/monkey caps, and winter outerwear directly.
- **Store administrators:** Internal operators managing the product catalog, stock levels, and live order fulfillment/tracking through a dedicated Admin Studio.

## Product Purpose

KALDOR Atelier is a luxury cold-weather direct-to-consumer (DTC) storefront selling heavyweight 520 GSM hoodies, extra-fine merino sweaters, thermal balaclavas/monkey caps, and winter outerwear. It delivers an interactive runway lookbook hero, real-time shopping cart with shipping-threshold tracking and promo support, shopper order tracking, and a dedicated Admin Studio for inventory and order operations.

## Positioning

Accessible-luxury cold-weather apparel (COS / Arket caliber) built around verifiable fabric specifications (520 GSM cotton, extra-fine merino, thermal ratings), an interactive runway-lookbook-to-cart flow, and instant sub-second first paint that never blocks storefront browsing on backend API round-trips.

## Operating Context

- **Checkout & payment mode:** Demo/sandbox checkout flow (no live payment gateway keys).
- **Currency & pricing discipline:** USD (`$`) with clean whole-dollar numbers only (never `.99` or `.95` endings):
  - Balaclavas / Monkey Caps & Accessories: `$35–$65`
  - Heavyweight 520 GSM Hoodies: `$95–$135`
  - Merino Knit Sweaters: `$110–$155`
  - Winter Outerwear / Overcoats: `$185–$280`
- **Cart & promotions:** Free shipping threshold at `$150` (powers the live cart drawer progress bar) and one promo code: `WINTER10`.
- **Post-purchase & operations:** Shopper-facing real-time order tracking paired with an Admin Studio for product CRUD, stock control, and order status updates.

## Capabilities and Constraints

- **Responsive web experience:** Full desktop and mobile support.
- **Instant sub-second first load & 60fps runtime:** Preloaded hero media, compressed WebP images with explicit dimensions, Vite route-level code splitting, Express compression, indexed `.lean()` MongoDB queries, and non-blocking hero rendering so the storefront opens immediately without waiting on API calls.
- **Open-source stack constraint:** 100% free open-source packages only; no paid APIs, SaaS, or commercial packages.
- **Open decisions:** Exact backend hosting target (if deployed outside local Node/Express) and final seeded SKU list remain to be authored during implementation.

## Brand Commitments

- **Brand name:** KALDOR Atelier (`KALDOR`).
- **Binding identity & palette constraints:** KALDOR Warm Alpine Editorial (`#F7F5F0` paper, `#EFECE5` stone, `#151413` ink, `#9E5A38` cedar).
- **Imagery sourcing constraint:** Verified Pexels or locally generated studio images only; zero guessed or broken external URLs.

## Evidence on Hand

- **Greenfield state:** No pre-existing codebase, product catalog, copy, photography, or brand files exist in the workspace yet.
- **Absences not to fabricate:** No real customer testimonials, press mentions, sales metrics, or live reviews exist; future work must not invent social proof or external claims. All garment imagery must be verified Pexels assets or locally generated studio visuals.

## Product Principles

1. **Immediate storefront entry:** Render the runway lookbook hero and primary shopping surface immediately without blocking initial paint on API responses.
2. **Specification-led apparel trust:** Highlight measurable garment specs (520 GSM weight, extra-fine merino, thermal ratings) as core product data.
3. **Transparent whole-dollar pricing:** Maintain clean whole-dollar USD pricing, deterministic `$150` free-shipping calculation, and `WINTER10` promo behavior without deceptive pricing tricks.
4. **Shopper-to-Admin continuity:** Keep storefront stock, variant availability, and order tracking directly backed by MongoDB state managed in Admin Studio.
5. **Verified assets only:** Never ship guessed URLs, placeholder copy, or fabricated endorsements; rely strictly on verified Pexels or locally generated studio imagery.

## Accessibility & Inclusion

- Target **WCAG 2.1 AA** conformance across the storefront, interactive lookbook, cart drawer, checkout, order tracking, and Admin Studio.
