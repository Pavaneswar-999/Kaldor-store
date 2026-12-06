import { useGSAP } from '@gsap/react';
import { useQuery } from '@tanstack/react-query';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PhotoTrailBand } from '@/components/PhotoTrailBand';
import { ProductCard } from '@/components/ProductCard';
import { RunwayHero } from '@/components/RunwayHero';
import { INITIAL_LOOKS, INITIAL_PRODUCTS } from '@/data/fallbackCatalog';
import { api } from '@/lib/api';

gsap.registerPlugin(ScrollTrigger);

const BENTO_CATEGORIES = [
  {
    slug: 'hoodies',
    title: 'Heavyweight 520 GSM Hoodies',
    spec: '520 GSM LOOPBACK · $95–$135',
    image: '/images/bento-hoodies.webp',
    contain: false,
    span: 'md:col-span-7',
  },
  {
    slug: 'headwear',
    title: 'Balaclavas & Monkey Caps',
    spec: '19.5μm EXTRA-FINE MERINO · $38–$60',
    image: '/images/bento-headwear.webp',
    contain: false,
    span: 'md:col-span-5',
  },
  {
    slug: 'sweaters',
    title: 'Merino & Alpaca Knitwear',
    spec: '5-GAUGE & 12-GAUGE · $110–$155',
    image: '/images/bento-knitwear.webp',
    contain: false,
    span: 'md:col-span-5',
  },
  {
    slug: 'outerwear',
    title: 'Double-Faced Wool & Outerwear',
    spec: '780 GSM MELTON & 700-FILL · $195–$280',
    image: '/images/bento-outerwear.webp',
    contain: false,
    span: 'md:col-span-7',
  },
];

const CRAFT_SPECS = [
  {
    metric: '520 GSM',
    title: 'Diagonal Loopback Cotton',
    detail: 'Custom-milled heavyweight organic cotton with double-lined storm hoods and zero drawcords.',
  },
  {
    metric: '19.5 μm',
    title: 'Italian Extra-Fine Merino',
    detail: 'Combed long-staple worsted merino spun for thermal warmth without prickle against bare skin.',
  },
  {
    metric: '-25°C',
    title: 'Sub-Zero System Rating',
    detail: 'Modular layering engineered from base mock-neck to 780 GSM overcoat and 20,000mm shell.',
  },
];

export default function HomePage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'KALDOR — Heavyweight Winter Atelier';
  }, []);

  // Non-blocking background hydration from MongoDB API (0ms initial paint from INITIAL_LOOKS / INITIAL_PRODUCTS)
  const { data: looksData } = useQuery({
    queryKey: ['lookbooks'],
    queryFn: () => api.getLookbooks(),
    staleTime: 60_000,
    retry: 1,
  });

  const { data: featuredData } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => api.getProducts({ featured: true, limit: 4 }),
    staleTime: 60_000,
    retry: 1,
  });

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cards = gsap.utils.toArray<HTMLElement>('.bento-curtain');
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { clipPath: 'inset(6% 0% 0% 0%)', opacity: 0.85 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    },
    { scope: pageRef }
  );

  const looks = looksData?.looks ?? INITIAL_LOOKS;
  const featuredProducts =
    featuredData?.items?.slice(0, 4) ??
    INITIAL_PRODUCTS.filter((p) => p.featured).slice(0, 4);

  return (
    <div ref={pageRef}>
      {/* Section 1: Signature Interactive Winter Lookbook Runway */}
      <RunwayHero looks={looks} />

      {/* Section 2: Monochrome Spec Ticker */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-b border-[#DFDAD0] bg-[#151413] py-3 text-[#F7F5F0]"
      >
        <div className="animate-spec-marquee font-mono text-[11px] tracking-[0.2em] uppercase">
          {[0, 1].map((dup) => (
            <span key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              <span>520 GSM LOOPBACK COTTON</span>
              <span className="text-[#9E5A38]">·</span>
              <span>100% EXTRA-FINE MERINO</span>
              <span className="text-[#9E5A38]">·</span>
              <span>FREE SHIPPING OVER $150</span>
              <span className="text-[#9E5A38]">·</span>
              <span>CODE WINTER10 FOR 10% OFF</span>
              <span className="text-[#9E5A38]">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* Section 3: Asymmetric Editorial Category Bento */}
      <section className="w-full px-6 py-16 md:px-10 lg:px-14 lg:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#DFDAD0] pb-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display-wide text-[clamp(1.75rem,3vw,2.75rem)] leading-none font-bold uppercase">
              Heavyweight Essentials
            </h2>
            <p className="mt-2 max-w-[48ch] text-sm text-[#66615B]">
              Four core cold-weather divisions built with transparent GSM weight, fiber origin, and thermal range.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.14em] text-[#151413] uppercase hover:text-[#9E5A38]"
          >
            View Complete Catalog
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {BENTO_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              className={`bento-curtain group relative flex flex-col overflow-hidden border border-[#DFDAD0] bg-[#EFECE5] p-6 transition-colors hover:border-[#151413] ${cat.span}`}
            >
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#9E5A38] uppercase tabular-nums">
                    {cat.spec}
                  </span>
                  <h3 className="font-display-wide mt-1.5 text-xl font-bold uppercase md:text-2xl">
                    {cat.title}
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#DFDAD0] bg-[#F7F5F0] text-[#151413] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <div className="relative mt-6 h-[260px] w-full flex-1 overflow-hidden border border-[#DFDAD0] bg-[#EFECE5] md:h-[320px] lg:h-[340px]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  width={960}
                  height={600}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-[var(--ease-silk)] group-hover:scale-[1.03]"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 4: Featured Garments + Material Craft Specs */}
      <section className="border-t border-[#DFDAD0] bg-[#FFFFFF]">
        <div className="w-full px-6 py-16 md:px-10 lg:px-14 lg:py-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display-wide text-[clamp(1.75rem,3vw,2.75rem)] leading-none font-bold uppercase">
                Selected Runway Releases
              </h2>
              <p className="mt-2 text-sm text-[#66615B]">
                Live inventory synced directly with KALDOR Atelier dispatch.
              </p>
            </div>
            <Link
              to="/shop?sort=featured"
              className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.14em] text-[#151413] uppercase hover:text-[#9E5A38]"
            >
              Shop Featured
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {/* Material Craft Spec Strip */}
          <div className="mt-16 grid grid-cols-1 divide-y divide-[#DFDAD0] border border-[#DFDAD0] bg-[#F7F5F0] md:grid-cols-3 md:divide-x md:divide-y-0">
            {CRAFT_SPECS.map((spec) => (
              <div key={spec.metric} className="p-6 md:p-8">
                <p className="font-mono text-3xl font-bold tracking-tight text-[#9E5A38] tabular-nums">
                  {spec.metric}
                </p>
                <h3 className="mt-2 font-display-wide text-sm font-bold tracking-[0.04em] uppercase">
                  {spec.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#66615B]">
                  {spec.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Interactive Atelier Archive Photo Trail */}
      <PhotoTrailBand />
    </div>
  );
}
