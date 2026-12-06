import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const TRAIL_IMAGES = [
  { src: '/images/p05-oatmeal.webp', alt: '5-gauge extra-fine merino fisherman rib knit' },
  { src: '/images/p13-camel.webp', alt: '780 GSM double-faced virgin wool overcoat' },
  { src: '/images/p09-taupe.webp', alt: 'Articulated extra-fine merino balaclava' },
  { src: '/images/p01-cedar.webp', alt: '520 GSM cedar diagonal loopback hoodie' },
  { src: '/images/p14-slate.webp', alt: 'RDS 700-fill matte ripstop down puffer' },
  { src: '/images/p17-oatmeal.webp', alt: 'Brushed merino-alpaca bouclé scarf' },
];

interface TrailStamp {
  id: number;
  src: string;
  alt: string;
  x: number;
  y: number;
  rot: number;
}

export function PhotoTrailBand() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastSpawnRef = useRef({ x: 0, y: 0, time: 0, index: 0 });
  const [stamps, setStamps] = useState<TrailStamp[]>([]);
  const [trailEnabled, setTrailEnabled] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.innerWidth < 820;
    setTrailEnabled(!coarse && !reduced && !narrow);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trailEnabled || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const now = performance.now();
    const dx = x - lastSpawnRef.current.x;
    const dy = y - lastSpawnRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 78 || now - lastSpawnRef.current.time < 65) return;

    const img = TRAIL_IMAGES[lastSpawnRef.current.index % TRAIL_IMAGES.length];
    lastSpawnRef.current = {
      x,
      y,
      time: now,
      index: lastSpawnRef.current.index + 1,
    };

    const id = Date.now() + Math.random();
    const rot = ((lastSpawnRef.current.index % 5) - 2) * 2.2;

    setStamps((prev) => [...prev.slice(-5), { id, src: img.src, alt: img.alt, x, y, rot }]);

    window.setTimeout(() => {
      setStamps((prev) => prev.filter((s) => s.id !== id));
    }, 900);
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      aria-label="Atelier Archive Editorial Band"
      className="relative overflow-hidden border-t border-[#DFDAD0] bg-[#EFECE5] px-4 py-20 text-[#151413] md:px-8 md:py-28"
    >
      {/* GPU-composited desktop cursor photo trail (capped at 6 preloaded WebP images) */}
      {trailEnabled &&
        stamps.map((stamp) => (
          <div
            key={stamp.id}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-10 h-44 w-36 border border-[#DFDAD0] bg-[#F7F5F0] transition-opacity duration-500"
            style={{
              transform: `translate3d(${stamp.x - 72}px, ${stamp.y - 88}px, 0) rotate(${stamp.rot}deg)`,
            }}
          >
            <img
              src={stamp.src}
              alt={stamp.alt}
              width={144}
              height={176}
              className="h-full w-full object-cover"
            />
          </div>
        ))}

      <div className="relative z-20 mx-auto max-w-[1440px]">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
              ATELIER ARCHIVE · TEXTILE STUDY
            </p>
            <h2 className="font-display-wide mt-3 text-[clamp(2rem,4vw,3.75rem)] leading-[0.95] font-bold uppercase">
              Engineered for Sub-Zero Discipline
            </h2>
            <p className="mt-4 max-w-[54ch] text-base text-[#66615B]">
              {trailEnabled
                ? 'Move across the archive table to inspect Lot 04 fabric studies—from 520 GSM combed loopback fleece to 19.5-micron Italian merino.'
                : 'Explore Lot 04 fabric studies—from 520 GSM combed loopback fleece to 19.5-micron Italian merino and 780 GSM double-faced wool.'}
            </p>
          </div>

          <Link
            to="/shop"
            className="ticket-notched inline-flex min-h-[48px] items-center gap-2 bg-[#151413] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E5A38]"
          >
            Explore All 18 Garments
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Clean static thumbnail strip for touch devices & reduced-motion parity */}
        {!trailEnabled && (
          <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {TRAIL_IMAGES.map((img) => (
              <div
                key={img.src}
                className="aspect-[4/5] overflow-hidden border border-[#DFDAD0] bg-[#F7F5F0]"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  width={240}
                  height={300}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
