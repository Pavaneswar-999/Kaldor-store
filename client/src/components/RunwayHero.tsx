import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  Receipt,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { INITIAL_LOOKS } from '@/data/fallbackCatalog';
import { cn, formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';
import type { Product, RunwayLook } from '@/types';
import { AtelierReceipt } from './AtelierReceipt';

interface RunwayHeroProps {
  looks?: RunwayLook[];
}

type RunwayStageMode = 'line' | 'lineup' | 'solo';

const LOOK_COLOR_OVERRIDES: Record<number, Record<string, string>> = {
  0: {
    'bergen-double-faced-wool-overcoat': 'Camel',
    'alder-520-gsm-loopback-hoodie': 'Cedar',
    'soren-extra-fine-merino-rib-sweater': 'Oatmeal',
  },
  1: {
    'valen-merino-ribbed-balaclava': 'Charcoal',
    'lune-thermal-merino-mock-neck': 'Warm Sand',
    'oslo-belted-wool-field-jacket': 'Moss',
  },
  2: {
    'bergen-double-faced-wool-overcoat': 'Stone Melange',
    'lune-thermal-merino-mock-neck': 'Charcoal',
  },
  3: {
    'svalbard-700-fill-down-puffer': 'Obsidian',
    'nord-520-gsm-raglan-zip-hoodie': 'Oat Stone',
  },
  4: {
    'elda-cable-knit-undyed-turtleneck': 'Undyed Ivory',
    'alta-oversized-boucle-wool-scarf': 'Oatmeal',
    'bram-cashmere-merino-fisherman-beanie': 'Slate',
  },
};

function resolveLookVariant(lookIdx: number, product: Product) {
  const desiredName = LOOK_COLOR_OVERRIDES[lookIdx]?.[product.slug];
  const matched = desiredName
    ? product.colors.find((c) => c.name.toLowerCase() === desiredName.toLowerCase())
    : undefined;
  const colorObj = matched ?? product.colors[0];
  return {
    colorName: colorObj?.name ?? 'Obsidian',
    imageUrl: colorObj?.image || product.images[0]?.url || '',
  };
}

export function RunwayHero({ looks = INITIAL_LOOKS }: RunwayHeroProps) {
  const activeLooks = looks.length > 0 ? looks : INITIAL_LOOKS;
  const total = activeLooks.length;

  const addToCart = useStore((s) => s.addToCart);
  const addLookToCart = useStore((s) => s.addLookToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const isWishlisted = useStore((s) => s.isWishlisted);

  const [stageMode, setStageMode] = useState<RunwayStageMode>('line');
  const [previousBrowseMode, setPreviousBrowseMode] = useState<'line' | 'lineup'>('line');
  const [rightView, setRightView] = useState<'pieces' | 'ticket'>('pieces');
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredLineupIdx, setHoveredLineupIdx] = useState<number | null>(null);
  const [renderPos, setRenderPos] = useState(0);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [addingLook, setAddingLook] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  const pRef = useRef(0);
  const targetRef = useRef(0);
  const inViewRef = useRef(true);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    lastX: number;
    startTarget: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    lastX: 0,
    startTarget: 0,
    moved: false,
  });
  const wheelTimerRef = useRef<number | null>(null);
  const touchSwipeRef = useRef<{ x: number; startIdx: number } | null>(null);
  const cursorState = useRef({ x: 0, y: 0, tx: 0, ty: 0, visible: false });

  const mqMobileMax = 820;

  useEffect(() => {
    const mqMobile = window.matchMedia(`(max-width: ${mqMobileMax}px)`);
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateFlags = () => {
      setIsMobile(mqMobile.matches);
      setReducedMotion(mqMotion.matches);
    };
    updateFlags();
    mqMobile.addEventListener('change', updateFlags);
    mqMotion.addEventListener('change', updateFlags);
    return () => {
      mqMobile.removeEventListener('change', updateFlags);
      mqMotion.removeEventListener('change', updateFlags);
    };
  }, []);

  const snapToIndex = useCallback(
    (idx: number) => {
      const normalized = ((idx % total) + total) % total;
      targetRef.current = normalized;
      setActiveIndex(normalized);
      if (reducedMotion || isMobile) {
        pRef.current = normalized;
        setRenderPos(normalized);
      }
      if (isMobile && mobileTrackRef.current) {
        const el = mobileTrackRef.current;
        el.scrollTo({
          left: normalized * el.clientWidth,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [total, reducedMotion, isMobile]
  );

  const enterSoloFocus = (idx: number) => {
    if (stageMode !== 'solo') {
      setPreviousBrowseMode(stageMode);
    }
    snapToIndex(idx);
    setStageMode('solo');
  };

  const exitSoloFocus = () => {
    setStageMode(previousBrowseMode);
  };

  // Single IntersectionObserver-gated rAF loop
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(stageEl);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      if (inViewRef.current) {
        if (reducedMotion) {
          pRef.current = targetRef.current;
        } else {
          const factor = 1 - Math.exp(-dt * 0.0072);
          pRef.current += (targetRef.current - pRef.current) * factor;
        }

        if (Math.abs(pRef.current - targetRef.current) < 0.0008) {
          pRef.current = targetRef.current;
        }
        setRenderPos(pRef.current);

        if (!isMobile && !reducedMotion && cursorRef.current) {
          const cs = cursorState.current;
          cs.x += (cs.tx - cs.x) * 0.22;
          cs.y += (cs.ty - cs.y) * 0.22;
          cursorRef.current.style.transform = `translate3d(${cs.x - 20}px, ${cs.y - 20}px, 0) scale(${cs.visible ? 1 : 0.7})`;
          cursorRef.current.style.opacity = cs.visible ? '1' : '0';
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [isMobile, reducedMotion]);

  const handleStageKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      snapToIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      snapToIndex(activeIndex - 1);
    } else if (e.key === 'Escape' && stageMode === 'solo') {
      exitSoloFocus();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || stageMode !== 'line') return;
    if ((e.target as HTMLElement).closest('[data-no-drag]')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      startTarget: targetRef.current,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect && !isMobile && !reducedMotion) {
      cursorState.current.tx = e.clientX - rect.left;
      cursorState.current.ty = e.clientY - rect.top;
      cursorState.current.visible = stageMode === 'line';
    }

    if (!dragRef.current.active || stageMode !== 'line') return;
    dragRef.current.lastX = e.clientX;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    const preview = Math.max(-0.45, Math.min(total - 1 + 0.45, dragRef.current.startTarget - dx / 220));
    targetRef.current = preview;
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const deltaX = dragRef.current.lastX - dragRef.current.startX;
    const startIdx = Math.round(dragRef.current.startTarget);
    dragRef.current.active = false;

    if (deltaX < -50) {
      snapToIndex((startIdx + 1) % total);
    } else if (deltaX > 50) {
      snapToIndex((startIdx - 1 + total) % total);
    } else {
      snapToIndex(startIdx);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isMobile || stageMode !== 'line') return;
    const dominantDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (dominantDelta === 0) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(total - 1, targetRef.current + dominantDelta / 380));
    targetRef.current = next;
    setActiveIndex(Math.round(next));

    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => {
      snapToIndex(Math.round(targetRef.current));
    }, 150);
  };

  const currentLook = activeLooks[activeIndex] ?? activeLooks[0];
  const currentPieces = currentLook.pieces;

  const getSelectedSize = (product: Product) => {
    const chosen = selectedSizes[product._id];
    if (chosen) return chosen;
    return product.sizes.find((s) => s.stock > 0)?.label ?? product.sizes[0]?.label ?? 'M';
  };

  const lookSubtotal = useMemo(
    () => currentPieces.reduce((sum, p) => sum + p.price, 0),
    [currentPieces]
  );
  const lookDiscount = Math.round(lookSubtotal * 0.1);
  const lookFinalTotal = lookSubtotal - lookDiscount;

  const handleAddFullLook = async () => {
    if (currentPieces.length === 0) return;
    setAddingLook(true);
    await addLookToCart(
      currentPieces.map((product) => ({
        product,
        size: getSelectedSize(product),
        color: resolveLookVariant(activeIndex, product).colorName,
      }))
    );
    setAddingLook(false);
    setMobileSheetOpen(false);
  };

  const ticketItems = currentPieces.map((p, idx) => ({
    code: String(idx + 1).padStart(2, '0'),
    title: p.title,
    size: getSelectedSize(p),
    price: p.price,
    selected: true,
  }));

  const lookNumber = String(activeIndex + 1).padStart(2, '0');

  return (
    <section
      aria-label="KALDOR Winter Runway Lookbook"
      className="relative border-b border-[#DFDAD0] bg-[#F7F5F0] text-[#151413]"
    >
      {/* MOBILE FLUID RUNWAY (<= 820px) */}
      {isMobile ? (
        <div className="flex min-h-[calc(100dvh-64px)] flex-col justify-between gap-2.5 px-4 py-3 sm:px-6">
          {/* Mobile Header Row: Collection Marker + Inline LINE | LINE-UP Toggle */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#9E5A38] uppercase">
                NOW SHOWING · {lookNumber} / {String(total).padStart(2, '0')}
              </p>
              <h1 className="font-display-wide mt-0.5 text-xl leading-[1.04] font-semibold tracking-[-0.025em] uppercase">
                AW26 Cold-Weather Atelier
              </h1>
            </div>
            <div
              role="group"
              aria-label="Runway view mode"
              className="inline-flex shrink-0 border border-[#DFDAD0] bg-[#EFECE5] p-0.5"
            >
              <button
                type="button"
                onClick={() => setStageMode('line')}
                className={cn(
                  'min-h-[36px] cursor-pointer px-3 font-mono text-[10px] font-medium uppercase',
                  stageMode === 'line' ? 'bg-[#151413] text-[#F7F5F0]' : 'text-[#66615B]'
                )}
              >
                LINE
              </button>
              <button
                type="button"
                onClick={() => setStageMode('lineup')}
                className={cn(
                  'min-h-[36px] cursor-pointer px-3 font-mono text-[10px] font-medium uppercase',
                  stageMode === 'lineup' ? 'bg-[#151413] text-[#F7F5F0]' : 'text-[#66615B]'
                )}
              >
                LINE-UP
              </button>
            </div>
          </div>

          {/* Mobile Clean Full-Frame Model Stage (NO background cutouts) */}
          <div className="relative flex flex-1 flex-col justify-center">
            {stageMode === 'lineup' ? (
              <div className="grid h-[46dvh] min-h-[260px] max-h-[360px] grid-cols-5 items-end gap-1.5 py-2">
                {activeLooks.map((look, idx) => {
                  const isSel = idx === activeIndex;
                  return (
                    <button
                      key={look.index}
                      type="button"
                      onClick={() => snapToIndex(idx)}
                      className="flex h-full cursor-pointer flex-col items-center justify-end"
                    >
                      <div
                        className={cn(
                          'w-full flex-1 overflow-hidden bg-transparent mix-blend-multiply transition-all duration-300',
                          isSel
                            ? 'opacity-100 grayscale-0'
                            : 'opacity-70 grayscale'
                        )}
                      >
                        <img
                          src={look.heroImage}
                          alt={look.title}
                          width={480}
                          height={640}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          className="h-full w-full object-contain object-bottom"
                        />
                      </div>
                      <span
                        className={cn(
                          'mt-1.5 font-mono text-[10px] tabular-nums',
                          isSel ? 'font-bold text-[#9E5A38]' : 'text-[#66615B]'
                        )}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div
                ref={mobileTrackRef}
                onTouchStart={(e) => {
                  const t = e.touches[0];
                  if (t) {
                    touchSwipeRef.current = { x: t.clientX, startIdx: activeIndex };
                  }
                }}
                onTouchEnd={(e) => {
                  const start = touchSwipeRef.current;
                  touchSwipeRef.current = null;
                  const t = e.changedTouches[0];
                  if (!start || !t) return;
                  const dx = t.clientX - start.x;
                  if (start.startIdx === total - 1 && dx < -50) {
                    snapToIndex(0);
                  } else if (start.startIdx === 0 && dx > 50) {
                    snapToIndex(total - 1);
                  }
                }}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (el.clientWidth > 0) {
                    const idx = Math.round(el.scrollLeft / el.clientWidth);
                    if (idx !== activeIndex && idx >= 0 && idx < total) {
                      setActiveIndex(idx);
                    }
                  }
                }}
                className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
              >
                {activeLooks.map((look, idx) => (
                  <div
                    key={look.index}
                    className="flex w-full shrink-0 snap-center flex-col items-center justify-center py-1"
                  >
                    <div className="aspect-[3/4] h-[44dvh] min-h-[240px] max-h-[380px] overflow-hidden bg-transparent mix-blend-multiply">
                      <img
                        src={look.heroImage}
                        alt={`KALDOR ${look.title}`}
                        width={480}
                        height={640}
                        loading="eager"
                        decoding={idx === 0 ? 'sync' : 'async'}
                        className="h-full w-full object-contain object-bottom"
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 h-2.5 w-36"
                      style={{
                        background:
                          'radial-gradient(ellipse 60% 16% at center, rgba(21, 20, 19, 0.12) 0%, transparent 70%)',
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Look Title + Stepper */}
          <div className="flex items-center justify-between gap-2 border-y border-[#DFDAD0] py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="font-display-wide text-2xl leading-none font-bold tabular-nums">
                {lookNumber}
              </span>
              <span className="truncate font-mono text-[11px] font-semibold tracking-[0.1em] text-[#151413] uppercase">
                {currentLook.title}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous look"
                onClick={() => snapToIndex(activeIndex - 1)}
                className="flex h-11 w-11 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next look"
                onClick={() => snapToIndex(activeIndex + 1)}
                className="flex h-11 w-11 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Mobile Horizontal Snap Garment Rail with Quick Size Pills */}
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
            {currentPieces.map((product) => {
              const chosenSize = getSelectedSize(product);
              const { colorName, imageUrl } = resolveLookVariant(activeIndex, product);
              return (
                <div
                  key={product._id}
                  className="flex w-[260px] shrink-0 snap-start items-center gap-3 border border-[#DFDAD0] bg-[#FFFFFF] p-3"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    className="aspect-[4/5] w-16 shrink-0 overflow-hidden border border-[#DFDAD0] bg-[#EFECE5]"
                  >
                    <img
                      src={imageUrl}
                      alt={product.title}
                      width={64}
                      height={80}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${product.slug}`}
                      className="block truncate text-xs font-semibold text-[#151413]"
                    >
                      {product.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[10px] text-[#66615B] tabular-nums">
                      {formatUsd(product.price)} · {colorName}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {product.sizes.map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          disabled={s.stock === 0}
                          onClick={() =>
                            setSelectedSizes((prev) => ({ ...prev, [product._id]: s.label }))
                          }
                          className={cn(
                            'min-h-[24px] border px-1.5 font-mono text-[9px] uppercase',
                            chosenSize === s.label
                              ? 'border-[#151413] bg-[#151413] text-[#F7F5F0]'
                              : 'border-[#DFDAD0] bg-[#F7F5F0] text-[#151413]'
                          )}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void addToCart({
                          productId: product._id,
                          size: chosenSize,
                          color: colorName,
                        })
                      }
                      className="mt-2 inline-flex min-h-[30px] cursor-pointer items-center gap-1 bg-[#9E5A38] px-2.5 font-mono text-[10px] font-medium text-[#FFFFFF] uppercase"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      ADD
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Anchored Full-Look Trigger */}
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="ticket-notched flex min-h-[46px] w-full cursor-pointer items-center justify-center bg-[#151413] px-4 font-mono text-xs font-semibold tracking-[0.14em] text-[#F7F5F0] uppercase tabular-nums"
          >
            ADD FULL LOOK · {formatUsd(lookSubtotal)}
          </button>
        </div>
      ) : (
        /* DESKTOP FLUID VIEWPORT EDITORIAL GRID */
        <div
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          className="relative flex min-h-[calc(100dvh-64px)] w-full flex-col justify-between bg-[#F7F5F0] px-6 py-4 focus:outline-none md:px-10 lg:px-14 xl:py-6"
        >
          {/* TOP ROW (Pacing Header + Flush LINE | LINE-UP Toggle) */}
          <div className="relative z-20 flex items-center justify-between gap-4 border-b border-[#DFDAD0] pb-4">
            {stageMode === 'solo' ? (
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={exitSoloFocus}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-[#151413] bg-[#FFFFFF] px-3.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#151413] uppercase transition-colors hover:bg-[#151413] hover:text-[#F7F5F0]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  BACK TO THE LINE
                </button>
                <div className="flex items-center gap-2.5">
                  <span className="bg-[#9E5A38] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#FFFFFF] uppercase">
                    NOW SHOWING
                  </span>
                  <span className="font-mono text-xs text-[#66615B] uppercase">
                    {currentLook.title}
                  </span>
                </div>
              </div>
            ) : (
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#66615B] uppercase">
                AW26 ATELIER RUNWAY · COLD-WEATHER LAYERING
              </p>
            )}

            <div
              role="group"
              aria-label="Runway view mode"
              className="inline-flex shrink-0 border border-[#DFDAD0] bg-[#EFECE5] p-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  setPreviousBrowseMode('line');
                  setStageMode('line');
                }}
                className={cn(
                  'min-h-[36px] cursor-pointer px-4 font-mono text-[11px] font-medium tracking-[0.16em] uppercase transition-colors',
                  stageMode === 'line'
                    ? 'bg-[#151413] text-[#F7F5F0]'
                    : 'text-[#66615B] hover:text-[#151413]'
                )}
              >
                LINE
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviousBrowseMode('lineup');
                  setStageMode('lineup');
                }}
                className={cn(
                  'min-h-[36px] cursor-pointer px-4 font-mono text-[11px] font-medium tracking-[0.16em] uppercase transition-colors',
                  stageMode === 'lineup'
                    ? 'bg-[#151413] text-[#F7F5F0]'
                    : 'text-[#66615B] hover:text-[#151413]'
                )}
              >
                LINE-UP
              </button>
            </div>
          </div>

          {/* CENTER STAGE — FLUID 3-COLUMN DISTRIBUTION (Flush Left | Flex-1 Runway | Flush Right) */}
          <div className="grid flex-1 grid-cols-1 items-center gap-5 py-3 lg:grid-cols-[300px_minmax(0,1fr)_370px] lg:gap-6 xl:grid-cols-[360px_minmax(0,1fr)_420px] xl:gap-8 xl:py-4">
            {/* ZONE A: Left Editorial Headline + Tactile Copy + Spec Ledger */}
            <div className="relative z-30 flex flex-shrink-0 flex-col justify-center gap-5">
              <div>
                <h1 className="font-display-wide text-[clamp(1.75rem,2.3vw,2.35rem)] leading-[1.02] font-semibold tracking-[-0.025em] uppercase">
                  AW26 Cold-Weather
                  <br />
                  Atelier Runway
                </h1>
                <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#66615B]">
                  Heavyweight 520 GSM loopback, extra-fine merino, and double-faced wool engineered for sub-zero layers.
                </p>
              </div>

              <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-4">
                <dl className="space-y-2.5 font-mono text-[10px] tracking-[0.12em] uppercase tabular-nums">
                  <div className="flex justify-between gap-2 border-b border-[#DFDAD0] pb-2">
                    <dt className="text-[#66615B]">Collection</dt>
                    <dd className="font-semibold text-[#151413]">AW26</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#DFDAD0] pb-2">
                    <dt className="text-[#66615B]">Thermal</dt>
                    <dd className="font-semibold text-[#9E5A38]">{currentLook.thermalRange}</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-b border-[#DFDAD0] pb-2">
                    <dt className="text-[#66615B]">Pieces</dt>
                    <dd className="font-semibold text-[#151413]">
                      {String(currentPieces.length).padStart(2, '0')}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#66615B]">Look Total</dt>
                    <dd className="font-bold text-[#151413]">{formatUsd(lookSubtotal)}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* ZONE B: Center Runway Walk (65-74% Stage Height Floating Models + Radial Ground Shadow) */}
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={() => {
                cursorState.current.visible = false;
              }}
              onWheel={handleWheel}
              className="relative z-10 flex h-full min-h-[60dvh] cursor-grab items-center justify-center overflow-hidden bg-[#F7F5F0] select-none active:cursor-grabbing xl:min-h-[65dvh]"
            >
              {/* Subtle Cursor Ring When Actively Hovering Runway */}
              {!reducedMotion && stageMode === 'line' && (
                <div
                  ref={cursorRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#151413]/35 bg-[#F7F5F0]/75 backdrop-blur-xs transition-opacity duration-150"
                  style={{ opacity: 0 }}
                >
                  <span className="font-mono text-[8px] font-semibold tracking-[0.12em] text-[#151413]">
                    DRAG
                  </span>
                </div>
              )}

              {stageMode === 'lineup' ? (
                <div className="grid h-full w-full grid-cols-5 items-center gap-2.5 px-1 py-4">
                  {activeLooks.map((look, idx) => {
                    const isActive = idx === activeIndex;
                    const isSpotlight = isActive || hoveredLineupIdx === idx;
                    const lookTotal = look.pieces.reduce((s, p) => s + p.price, 0);

                    return (
                      <button
                        key={look.index}
                        type="button"
                        onMouseEnter={() => setHoveredLineupIdx(idx)}
                        onMouseLeave={() => setHoveredLineupIdx(null)}
                        onClick={() => enterSoloFocus(idx)}
                        className="group relative flex cursor-pointer flex-col items-center justify-center focus:outline-none"
                      >
                        <div
                          className="aspect-[3/4] w-full overflow-hidden bg-transparent mix-blend-multiply transition-all duration-350 ease-[var(--ease-silk)]"
                          style={{
                            filter: isSpotlight
                              ? 'grayscale(0%)'
                              : 'grayscale(100%)',
                            opacity: isSpotlight ? 1 : 0.78,
                            transform: isSpotlight ? 'scale(1.04)' : 'scale(0.96)',
                          }}
                        >
                          <img
                            src={look.heroImage}
                            alt={`KALDOR ${look.title}`}
                            width={720}
                            height={960}
                            loading="eager"
                            className="h-full w-full object-contain object-bottom"
                          />
                        </div>
                        <span
                          aria-hidden="true"
                          className="-mt-1 h-2.5 w-3/4"
                          style={{
                            background:
                              'radial-gradient(ellipse 60% 16% at center, rgba(21, 20, 19, 0.12) 0%, transparent 70%)',
                          }}
                        />
                        <div className="mt-2 flex flex-col items-center">
                          {isActive ? (
                            <span className="bg-[#151413] px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] text-[#F7F5F0] uppercase tabular-nums">
                              {look.title.split(' ')[0]} · {formatUsd(lookTotal)}
                            </span>
                          ) : (
                            <span className="font-mono text-[11px] font-medium text-[#66615B] tabular-nums group-hover:text-[#151413]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="relative flex h-full w-full items-center justify-center">
                  {activeLooks.map((look, idx) => {
                    const offset = idx - renderPos;
                    const absOffset = Math.abs(offset);
                    const isSolo = stageMode === 'solo';

                    const translateX = isSolo ? offset * 680 : offset * 205;
                    const scale = isSolo
                      ? idx === activeIndex
                        ? 1.03
                        : 0.72
                      : absOffset < 0.5
                        ? 1 - absOffset * 0.28
                        : absOffset < 1.5
                          ? 0.85 - (absOffset - 1) * 0.13
                          : 0.72;
                    const opacity = isSolo
                      ? idx === activeIndex
                        ? 1
                        : 0
                      : Math.max(0.65, 1 - absOffset * 0.35);
                    const blurPx =
                      isSolo || reducedMotion
                        ? 0
                        : absOffset > 0.35
                          ? Math.min(1, (absOffset - 0.35) * 1.6)
                          : 0;

                    return (
                      <button
                        key={look.index}
                        type="button"
                        aria-label={`Select Look ${String(idx + 1).padStart(2, '0')}: ${look.title}`}
                        onClick={() => {
                          if (dragRef.current.moved) return;
                          if (idx === activeIndex && stageMode === 'line') {
                            enterSoloFocus(idx);
                          } else {
                            snapToIndex(idx);
                          }
                        }}
                        style={{
                          transform: `translate3d(calc(-50% + ${translateX}px), 0px, 0) scale(${scale})`,
                          opacity,
                          filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                          zIndex: idx === activeIndex ? 20 : Math.max(5, 15 - Math.round(absOffset * 3)),
                          pointerEvents: isSolo && idx !== activeIndex ? 'none' : 'auto',
                        }}
                        className="absolute left-1/2 flex h-[62dvh] min-h-[410px] max-h-[640px] aspect-[3/4] cursor-pointer flex-col items-center justify-center mix-blend-multiply focus:outline-none xl:h-[66dvh]"
                      >
                        <div className="h-full w-full overflow-hidden bg-transparent">
                          <img
                            src={look.heroImage}
                            alt={`KALDOR ${look.title} winter lookbook model`}
                            width={720}
                            height={960}
                            loading="eager"
                            decoding={idx === 0 ? 'sync' : 'async'}
                            fetchPriority={idx === 0 ? 'high' : 'auto'}
                            className="pointer-events-none h-full w-full object-contain object-bottom"
                          />
                        </div>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none -mt-1.5 h-3.5 w-3/4"
                          style={{
                            background:
                              'radial-gradient(ellipse 60% 16% at center, rgba(21, 20, 19, 0.12) 0%, transparent 70%)',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ZONE C: Right Pieces Rail (Flush Right 370/420px, Opaque Ground, z-30 Above Stage) */}
            <aside className="relative z-30 flex w-full flex-shrink-0 flex-col justify-between border border-[#DFDAD0] bg-[#EFECE5]">
              <div className="flex items-center justify-between gap-3 border-b border-[#DFDAD0] px-4 py-3.5">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#151413] uppercase tabular-nums">
                    IN THIS LOOK — {lookNumber}/{String(total).padStart(2, '0')}
                  </span>
                  <p className="mt-0.5 font-mono text-[10px] tracking-[0.12em] text-[#66615B] uppercase">
                    THERMAL {currentLook.thermalRange}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRightView((v) => (v === 'pieces' ? 'ticket' : 'pieces'))
                  }
                  className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#151413] bg-[#FFFFFF] px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.11em] text-[#151413] uppercase transition-colors hover:bg-[#151413] hover:text-[#F7F5F0]"
                >
                  <Receipt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{rightView === 'pieces' ? 'VIEW LOOK TICKET' : 'BACK TO PIECES'}</span>
                </button>
              </div>

              {rightView === 'pieces' ? (
                <ul className="flex-1 divide-y divide-[#DFDAD0] overflow-y-auto">
                  {currentPieces.map((product, idx) => {
                    const chosenSize = getSelectedSize(product);
                    const saved = isWishlisted(product._id);
                    const { colorName, imageUrl } = resolveLookVariant(activeIndex, product);

                    return (
                      <li key={product._id} className="flex gap-3.5 p-3.5">
                        <Link
                          to={`/product/${product.slug}`}
                          className="relative aspect-[4/5] w-[72px] shrink-0 overflow-hidden border border-[#DFDAD0] bg-[#EFECE5]"
                        >
                          <img
                            src={imageUrl}
                            alt={`${product.title} in ${colorName}`}
                            width={72}
                            height={90}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-top"
                          />
                          <span className="absolute top-1 left-1 bg-[#F7F5F0]/92 px-1 font-mono text-[9px] font-semibold text-[#66615B] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/product/${product.slug}`}
                                className="text-[13px] leading-snug font-semibold text-[#151413] hover:text-[#9E5A38]"
                              >
                                {product.title}
                              </Link>
                              <button
                                type="button"
                                aria-label={
                                  saved
                                    ? `Remove ${product.title} from saved`
                                    : `Save ${product.title}`
                                }
                                onClick={() => void toggleWishlist(product._id)}
                                className="shrink-0 cursor-pointer p-1 text-[#66615B] hover:text-[#9E5A38]"
                              >
                                <Heart
                                  className={cn(
                                    'h-4 w-4',
                                    saved && 'fill-[#9E5A38] text-[#9E5A38]'
                                  )}
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                            <p className="mt-0.5 line-clamp-1 font-mono text-[10px] text-[#66615B]">
                              {product.fabricSpec.gsm} · {colorName}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div
                              className="flex flex-wrap gap-1"
                              role="group"
                              aria-label={`Select size for ${product.title}`}
                            >
                              {product.sizes.map((s) => {
                                const active = chosenSize === s.label;
                                return (
                                  <button
                                    key={s.label}
                                    type="button"
                                    disabled={s.stock === 0}
                                    onClick={() =>
                                      setSelectedSizes((prev) => ({
                                        ...prev,
                                        [product._id]: s.label,
                                      }))
                                    }
                                    className={cn(
                                      'min-h-[28px] cursor-pointer border px-2 font-mono text-[10px] uppercase transition-colors',
                                      s.stock === 0
                                        ? 'cursor-not-allowed border-[#DFDAD0] text-[#9E978E] line-through'
                                        : active
                                          ? 'border-[#151413] bg-[#151413] text-[#F7F5F0]'
                                          : 'border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] hover:border-[#151413]'
                                    )}
                                  >
                                    {s.label}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <span className="font-mono text-sm font-bold text-[#151413] tabular-nums">
                                {formatUsd(product.price)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  void addToCart({
                                    productId: product._id,
                                    size: chosenSize,
                                    color: colorName,
                                  })
                                }
                                className="inline-flex min-h-[30px] shrink-0 cursor-pointer items-center gap-1 bg-[#9E5A38] px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-[#FFFFFF] uppercase transition-colors hover:bg-[#151413]"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                                ADD
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto p-4">
                  <AtelierReceipt
                    ticketNumber={`No. ${lookNumber}`}
                    heading={currentLook.title}
                    subheading={`${currentLook.thermalRange} · ${currentPieces.length} PIECES`}
                    items={ticketItems}
                    subtotal={lookSubtotal}
                    discount={lookDiscount}
                    shippingCost={lookFinalTotal >= 150 ? 0 : 15}
                    total={lookFinalTotal}
                    primaryCtaLabel="Add full look to bag"
                    primaryBusy={addingLook}
                    onPrimaryCta={handleAddFullLook}
                    secondaryActionLabel="Back to the line"
                    onSecondaryAction={() => setRightView('pieces')}
                  />
                </div>
              )}

              {/* Bundle Summary Footer Inside Rail */}
              <div className="border-t border-[#DFDAD0] bg-[#FFFFFF] px-4 py-3.5">
                <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
                  <span className="text-[#66615B]">LOOK BUNDLE (-10% WINTER10)</span>
                  <span className="font-bold text-[#151413]">{formatUsd(lookFinalTotal)}</span>
                </div>
              </div>
            </aside>
          </div>

          {/* BOTTOM CONTROL SPAN — FULL-GRID ALIGNED WITH 3-COLUMN ARCHITECTURE */}
          <div className="relative z-20 grid grid-cols-1 items-center gap-4 border-t border-[#DFDAD0] pt-3.5 lg:grid-cols-[300px_minmax(0,1fr)_370px] lg:gap-6 xl:grid-cols-[360px_minmax(0,1fr)_420px] xl:gap-8 xl:pt-4">
            {/* Left Edge: Look Number + Title */}
            <div className="flex items-center gap-4">
              <span className="font-display-wide shrink-0 text-[40px] leading-[0.86] font-bold text-[#151413] tabular-nums">
                {lookNumber}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#9E5A38] uppercase">
                  {currentLook.title}
                </p>
                <p className="line-clamp-2 text-xs leading-snug text-[#66615B]">{currentLook.subtitle}</p>
              </div>
            </div>

            {/* Center: Stepper Arrows + Primary CTA (Single Line at >= 1366px) */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 lg:flex-nowrap xl:gap-2">
              {stageMode === 'lineup' ? (
                <>
                  {activeLooks.map((look, idx) => (
                    <button
                      key={look.index}
                      type="button"
                      onClick={() => snapToIndex(idx)}
                      className={cn(
                        'min-h-[40px] cursor-pointer border px-3 font-mono text-xs tabular-nums transition-colors',
                        idx === activeIndex
                          ? 'border-[#151413] bg-[#151413] font-semibold text-[#F7F5F0]'
                          : 'border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] hover:border-[#151413]'
                      )}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => enterSoloFocus(activeIndex)}
                    className="ticket-notched ml-1 min-h-[40px] cursor-pointer whitespace-nowrap bg-[#9E5A38] px-4 font-mono text-[11px] font-medium tracking-[0.12em] text-[#FFFFFF] uppercase hover:bg-[#151413]"
                  >
                    SHOP THIS LOOK
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    aria-label="Previous look"
                    onClick={() => snapToIndex(activeIndex - 1)}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] transition-colors hover:border-[#151413] xl:h-11 xl:w-11"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {stageMode === 'line' && (
                    <button
                      type="button"
                      onClick={() => enterSoloFocus(activeIndex)}
                      className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap border border-[#151413] bg-[#FFFFFF] px-3 font-mono text-[10px] font-medium tracking-[0.1em] text-[#151413] uppercase transition-colors hover:bg-[#EFECE5] xl:min-h-[44px] xl:px-4 xl:text-[11px]"
                    >
                      SHOP THIS LOOK
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={addingLook}
                    onClick={handleAddFullLook}
                    className="ticket-notched flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap bg-[#151413] px-4 py-2 font-mono text-[10px] font-medium tracking-[0.12em] text-[#F7F5F0] uppercase tabular-nums transition-colors hover:bg-[#9E5A38] xl:min-h-[44px] xl:px-5 xl:text-[11px]"
                  >
                    {addingLook
                      ? 'ADDING LOOK...'
                      : `ADD FULL LOOK · ${formatUsd(lookSubtotal)}`}
                  </button>

                  <button
                    type="button"
                    aria-label="Next look"
                    onClick={() => snapToIndex(activeIndex + 1)}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] transition-colors hover:border-[#151413] xl:h-11 xl:w-11"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Right Edge: Flush Bundle & Ticket Action Bar */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRightView((v) => (v === 'pieces' ? 'ticket' : 'pieces'))}
                className="min-h-[44px] cursor-pointer border border-[#151413] bg-[#FFFFFF] px-3 font-mono text-[11px] font-medium tracking-[0.1em] text-[#151413] uppercase hover:bg-[#EFECE5]"
              >
                {rightView === 'pieces' ? 'VIEW TICKET' : 'VIEW PIECES'}
              </button>
              <button
                type="button"
                disabled={addingLook}
                onClick={handleAddFullLook}
                className="ticket-notched min-h-[44px] cursor-pointer bg-[#151413] px-3 font-mono text-[11px] font-medium tracking-[0.1em] text-[#F7F5F0] uppercase tabular-nums hover:bg-[#9E5A38]"
              >
                ADD LOOK · {formatUsd(lookSubtotal)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet for Perforated Atelier Ticket */}
      {isMobile && mobileSheetOpen && (
        <div
          className="fixed inset-0 z-[68] flex items-end bg-[#151413]/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Look Ticket & Sizes"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileSheetOpen(false);
          }}
        >
          <div className="max-h-[88dvh] w-full overflow-y-auto border-t border-[#151413] bg-[#F7F5F0] p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#DFDAD0] pb-3">
              <span className="font-mono text-xs font-semibold tracking-[0.14em] uppercase">
                LOOK {lookNumber} · ATELIER TICKET
              </span>
              <button
                type="button"
                aria-label="Close ticket sheet"
                onClick={() => setMobileSheetOpen(false)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <AtelierReceipt
              ticketNumber={`No. ${lookNumber}`}
              heading={currentLook.title}
              subheading={currentLook.thermalRange}
              items={ticketItems}
              subtotal={lookSubtotal}
              discount={lookDiscount}
              shippingCost={lookFinalTotal >= 150 ? 0 : 15}
              total={lookFinalTotal}
              primaryCtaLabel="Add full look to bag"
              primaryBusy={addingLook}
              onPrimaryCta={handleAddFullLook}
              secondaryActionLabel="Close"
              onSecondaryAction={() => setMobileSheetOpen(false)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
