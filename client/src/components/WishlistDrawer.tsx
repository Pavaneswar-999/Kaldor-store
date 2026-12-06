import { Heart, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { INITIAL_PRODUCTS } from '@/data/fallbackCatalog';
import { formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';
import type { Product } from '@/types';

export function WishlistDrawer({ products = INITIAL_PRODUCTS }: { products?: Product[] }) {
  const navigate = useNavigate();
  const wishlistOpen = useStore((s) => s.wishlistOpen);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);
  const user = useStore((s) => s.user);
  const guestWishlist = useStore((s) => s.guestWishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToCart = useStore((s) => s.addToCart);

  useEffect(() => {
    if (!wishlistOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWishlistOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [wishlistOpen, setWishlistOpen]);

  if (!wishlistOpen) return null;

  const ids = user ? user.savedItems : guestWishlist;
  const savedProducts = products.filter((p) => ids.includes(p._id));

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-[#151413]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Garments"
      onClick={(e) => {
        if (e.target === e.currentTarget) setWishlistOpen(false);
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-[#DFDAD0] bg-[#F7F5F0] text-[#151413]">
        <div className="flex items-center justify-between border-b border-[#DFDAD0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 text-[#9E5A38]" aria-hidden="true" />
            <h2 className="font-mono text-xs font-semibold tracking-[0.16em] uppercase tabular-nums">
              SAVED ARCHIVE [{savedProducts.length}]
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close saved archive"
            onClick={() => setWishlistOpen(false)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#151413] hover:bg-[#EFECE5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {savedProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="border border-[#DFDAD0] bg-[#EFECE5] px-6 py-8">
                <p className="font-display-wide text-base font-bold uppercase">
                  No saved pieces yet
                </p>
                <p className="mt-1.5 text-sm text-[#66615B]">
                  Bookmark heavyweight pieces from the runway or archive catalog.
                </p>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[#DFDAD0]">
              {savedProducts.map((product) => {
                const defaultSize =
                  product.sizes.find((s) => s.stock > 0)?.label ?? product.sizes[0]?.label ?? 'M';
                const defaultColor = product.colors[0]?.name ?? 'Obsidian';

                return (
                  <li key={product._id} className="flex gap-4 py-4">
                    <div className="h-24 w-20 shrink-0 overflow-hidden border border-[#DFDAD0] bg-[#EFECE5]">
                      <img
                        src={product.images[0]?.url}
                        alt={product.title}
                        width={80}
                        height={96}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setWishlistOpen(false);
                            navigate(`/product/${product.slug}`);
                          }}
                          className="cursor-pointer truncate text-left text-sm font-semibold hover:text-[#9E5A38]"
                        >
                          {product.title}
                        </button>
                        <p className="font-mono text-xs text-[#66615B] tabular-nums">
                          {product.fabricSpec.gsm} · {formatUsd(product.price)}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setWishlistOpen(false);
                            void addToCart({
                              productId: product._id,
                              size: defaultSize,
                              color: defaultColor,
                            });
                          }}
                          className="min-h-[36px] cursor-pointer bg-[#151413] px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38]"
                        >
                          Add ({defaultSize})
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${product.title} from saved`}
                          onClick={() => void toggleWishlist(product._id)}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#66615B] hover:text-[#9E5A38]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
