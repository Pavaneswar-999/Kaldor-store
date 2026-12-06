import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '@/components/ProductCard';
import { INITIAL_PRODUCTS } from '@/data/fallbackCatalog';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

gsap.registerPlugin(Flip);

const CATEGORIES = [
  { value: '', label: 'All Archive' },
  { value: 'hoodies', label: 'Hoodies' },
  { value: 'sweaters', label: 'Merino Knitwear' },
  { value: 'headwear', label: 'Headwear' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'accessories', label: 'Accessories' },
] as const;

const SIZES = ['S', 'M', 'L', 'XL', 'ONE SIZE'];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') ?? '';
  const size = searchParams.get('size') ?? '';
  const sort = (searchParams.get('sort') ?? 'featured') as
    | 'featured'
    | 'newest'
    | 'price_asc'
    | 'price_desc';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const urlQuery = searchParams.get('q') ?? '';

  const [searchText, setSearchText] = useState(urlQuery);
  const [debouncedQ, setDebouncedQ] = useState(urlQuery);
  const [items, setItems] = useState<Product[]>(INITIAL_PRODUCTS);
  const [facets, setFacets] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  useEffect(() => {
    document.title = category
      ? `${category.toUpperCase()} — Shop — KALDOR`
      : 'Shop — KALDOR';
  }, [category]);

  useEffect(() => {
    setSearchText(urlQuery);
    setDebouncedQ(urlQuery);
  }, [urlQuery]);

  // 200ms debounced search
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQ(searchText.trim());
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const updateParam = (key: string, val: string) => {
    if (gridRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      flipStateRef.current = Flip.getState(gridRef.current.querySelectorAll('[data-flip-id]'));
    }
    const next = new URLSearchParams(searchParams);
    if (!val) {
      next.delete(key);
    } else {
      next.set(key, val);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => {
    if (gridRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      flipStateRef.current = Flip.getState(gridRef.current.querySelectorAll('[data-flip-id]'));
    }
    setSearchText('');
    setDebouncedQ('');
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    let active = true;
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const res = await api.getProducts({
          q: debouncedQ || undefined,
          category: category || undefined,
          size: size || undefined,
          sort,
          inStock: inStockOnly || undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          limit: 48,
        });
        if (!active) return;
        setItems(res.items);
        setFacets(res.facets);
      } catch {
        if (!active) return;
        // Graceful instant local filtering fallback if offline
        const lower = debouncedQ.toLowerCase();
        const filtered = INITIAL_PRODUCTS.filter((p) => {
          if (category && p.category !== category) return false;
          if (size && !p.sizes.some((s) => s.label === size && s.stock > 0)) return false;
          if (inStockOnly && p.totalStock <= 0) return false;
          if (maxPrice && p.price > Number(maxPrice)) return false;
          if (
            lower &&
            !`${p.title} ${p.subtitle} ${p.fabricSpec.material} ${p.fabricSpec.gsm}`
              .toLowerCase()
              .includes(lower)
          ) {
            return false;
          }
          return true;
        }).sort((a, b) => {
          if (sort === 'price_asc') return a.price - b.price;
          if (sort === 'price_desc') return b.price - a.price;
          if (sort === 'newest') return Number(b.isNewArrival) - Number(a.isNewArrival);
          return Number(b.featured) - Number(a.featured);
        });
        setItems(filtered);
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchCatalog();
    return () => {
      active = false;
    };
  }, [debouncedQ, category, size, sort, inStockOnly, maxPrice]);

  useLayoutEffect(() => {
    if (!flipStateRef.current || !gridRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.42,
      ease: 'power2.out',
      stagger: 0.02,
      simple: true,
    });
  }, [items]);

  const activeFilterCount = useMemo(() => {
    let c = 0;
    if (category) c++;
    if (size) c++;
    if (inStockOnly) c++;
    if (maxPrice) c++;
    if (debouncedQ) c++;
    return c;
  }, [category, size, inStockOnly, maxPrice, debouncedQ]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-8 md:py-14">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#DFDAD0] pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
            KALDOR ARCHIVE · AW26
          </p>
          <h1 className="font-display-wide mt-2 text-[clamp(2rem,3.8vw,3.5rem)] leading-none font-bold uppercase">
            {CATEGORIES.find((c) => c.value === category)?.label || 'All Archive'}
          </h1>
        </div>

        {/* Search + Sort Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-h-[44px] items-center gap-2 border border-[#DFDAD0] bg-[#FFFFFF] px-3.5 focus-within:border-[#151413] sm:w-72">
            <Search className="h-4 w-4 shrink-0 text-[#66615B]" aria-hidden="true" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search GSM, merino, coat..."
              aria-label="Filter catalog by keyword"
              className="w-full bg-transparent text-sm text-[#151413] placeholder:text-[#66615B] focus:outline-none"
            />
            {searchText && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchText('');
                  updateParam('q', '');
                }}
                className="cursor-pointer text-[#66615B] hover:text-[#151413]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="sr-only">
              Sort garments
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="min-h-[44px] cursor-pointer border border-[#DFDAD0] bg-[#FFFFFF] px-3.5 font-mono text-xs text-[#151413] uppercase"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: New Arrivals</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#151413] bg-[#FFFFFF] px-4 font-mono text-xs uppercase md:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
          </div>
        </div>
      </div>

      {/* Swiss Filter Bar */}
      <div
        className={cn(
          'border-b border-[#DFDAD0] py-5',
          mobileFiltersOpen ? 'block' : 'hidden md:block'
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Categories */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
            {CATEGORIES.map((cat) => {
              const active = category === cat.value;
              const count = cat.value ? facets[cat.value] : undefined;
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => updateParam('category', cat.value)}
                  className={cn(
                    'min-h-[38px] cursor-pointer border px-3.5 font-mono text-[11px] tracking-[0.12em] uppercase tabular-nums transition-colors',
                    active
                      ? 'border-[#151413] bg-[#151413] text-[#F7F5F0]'
                      : 'border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] hover:border-[#151413]'
                  )}
                >
                  {cat.label}
                  {count !== undefined && <span className="ml-1.5 opacity-65">[{count}]</span>}
                </button>
              );
            })}
          </div>

          {/* Size, Price, Stock Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by size">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateParam('size', size === s ? '' : s)}
                  className={cn(
                    'min-h-[34px] cursor-pointer border px-2.5 font-mono text-[10px] uppercase transition-colors',
                    size === s
                      ? 'border-[#9E5A38] bg-[#9E5A38] text-[#FFFFFF]'
                      : 'border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] hover:border-[#151413]'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <select
              aria-label="Maximum price"
              value={maxPrice}
              onChange={(e) => updateParam('maxPrice', e.target.value)}
              className="min-h-[36px] cursor-pointer border border-[#DFDAD0] bg-[#FFFFFF] px-2.5 font-mono text-[11px] text-[#151413] uppercase"
            >
              <option value="">Any Price</option>
              <option value="75">Under $75</option>
              <option value="150">Under $150</option>
              <option value="220">Under $220</option>
            </select>

            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-[11px] text-[#151413] uppercase">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
                className="accent-[#9E5A38]"
              />
              In Stock
            </label>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 font-mono text-[11px] text-[#9E5A38] uppercase hover:text-[#151413]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between py-4 font-mono text-[11px] tracking-[0.14em] text-[#66615B] uppercase tabular-nums">
        <span>{loading ? 'UPDATING ARCHIVE...' : `${items.length} GARMENTS`}</span>
        <span>ALL PRICES WHOLE-DOLLAR USD</span>
      </div>

      {/* Catalog Grid */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="aspect-[4/5] animate-pulse border border-[#DFDAD0] bg-[#EFECE5]" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="my-12 border border-[#DFDAD0] bg-[#EFECE5] px-6 py-16 text-center">
          <p className="font-mono text-xs tracking-[0.16em] text-[#9E5A38] uppercase">
            ZERO GARMENTS MATCHED
          </p>
          <h2 className="font-display-wide mt-2 text-2xl font-bold uppercase">
            No matching archive items
          </h2>
          <p className="mx-auto mt-2 max-w-[42ch] text-sm text-[#66615B]">
            Clear your active size, price ceiling, or keyword filters to inspect all 18 cold-weather essentials.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="ticket-notched mt-6 inline-flex min-h-[44px] cursor-pointer items-center bg-[#151413] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38]"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
