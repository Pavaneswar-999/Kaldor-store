import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INITIAL_PRODUCTS } from '@/data/fallbackCatalog';
import { api } from '@/lib/api';
import { formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';
import type { Product } from '@/types';

export function SearchCommandModal() {
  const navigate = useNavigate();
  const searchOpen = useStore((s) => s.searchOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>(INITIAL_PRODUCTS.slice(0, 6));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!useStore.getState().searchOpen);
      } else if (e.key === 'Escape' && useStore.getState().searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(INITIAL_PRODUCTS.filter((p) => p.featured).slice(0, 6));
      return;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.getProducts({ q: trimmed, limit: 8 });
        setResults(res.items);
      } catch {
        const lower = trimmed.toLowerCase();
        setResults(
          INITIAL_PRODUCTS.filter(
            (p) =>
              p.title.toLowerCase().includes(lower) ||
              p.category.toLowerCase().includes(lower) ||
              p.fabricSpec.material.toLowerCase().includes(lower) ||
              p.fabricSpec.gsm.toLowerCase().includes(lower)
          ).slice(0, 8)
        );
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => window.clearTimeout(timer);
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-[#151413]/70 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search Archive"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl border border-[#151413] bg-[#F7F5F0] text-[#151413]">
        <div className="flex items-center gap-3 border-b border-[#DFDAD0] bg-[#FFFFFF] px-5 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#66615B]" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 520 GSM, merino, balaclava, overcoat..."
            aria-label="Search garments"
            className="min-h-[36px] w-full bg-transparent text-sm text-[#151413] placeholder:text-[#66615B] focus:outline-none"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#66615B] hover:text-[#151413]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick category pills */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#DFDAD0] bg-[#EFECE5] px-5 py-2.5">
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#66615B] uppercase">
            QUICK FILTER:
          </span>
          {(['hoodies', 'sweaters', 'headwear', 'outerwear', 'accessories'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate(`/shop?category=${cat}`);
                }}
                className="cursor-pointer border border-[#DFDAD0] bg-[#F7F5F0] px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#151413] uppercase hover:border-[#151413]"
              >
                {cat}
              </button>
            )
          )}
        </div>

        <div className="max-h-[55dvh] overflow-y-auto">
          {loading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse bg-[#EFECE5]" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="font-mono text-xs tracking-[0.14em] text-[#66615B] uppercase">
                NO GARMENTS MATCHED &ldquo;{query}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/shop');
                }}
                className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[#151413] px-5 py-2 font-mono text-xs tracking-[0.12em] uppercase hover:bg-[#151413] hover:text-[#F7F5F0]"
              >
                View Full Archive
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#DFDAD0]">
              {results.map((item) => (
                <li key={item._id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate(`/product/${item.slug}`);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-[#EFECE5]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="h-14 w-11 shrink-0 overflow-hidden border border-[#DFDAD0] bg-[#EFECE5]">
                        <img
                          src={item.images[0]?.url}
                          alt={item.title}
                          width={44}
                          height={56}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#151413]">
                          {item.title}
                        </p>
                        <p className="font-mono text-[11px] text-[#66615B]">
                          {item.fabricSpec.gsm} · {item.fabricSpec.material}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        {formatUsd(item.price)}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#66615B]" aria-hidden="true" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
