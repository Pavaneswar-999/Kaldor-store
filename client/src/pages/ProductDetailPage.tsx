import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, ChevronDown, Heart, Loader2, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { KaldorLogo } from '@/components/KaldorLogo';
import { ProductCard } from '@/components/ProductCard';
import { INITIAL_PRODUCTS } from '@/data/fallbackCatalog';
import { api } from '@/lib/api';
import { cn, formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';

export default function ProductDetailPage() {
  const { slug = '' } = useParams();
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const isWishlisted = useStore((s) => s.isWishlisted);
  const setInfoModal = useStore((s) => s.setInfoModal);

  const fallbackProduct = INITIAL_PRODUCTS.find((p) => p.slug === slug);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.getProductBySlug(slug),
    retry: 1,
  });

  const product = data?.product ?? fallbackProduct;
  const related =
    data?.related ??
    (product
      ? INITIAL_PRODUCTS.filter(
          (p) => p.category === product.category && p._id !== product._id
        ).slice(0, 4)
      : []);

  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [addState, setAddState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [openAccordion, setOpenAccordion] = useState<'fabric' | 'fit' | 'shipping'>('fabric');

  useEffect(() => {
    if (product) {
      document.title = `${product.title} — KALDOR`;
      setSelectedColor(product.colors[0]?.name ?? 'Obsidian');
      const firstInStock = product.sizes.find((s) => s.stock > 0)?.label ?? product.sizes[0]?.label ?? '';
      setSelectedSize(firstInStock);
    }
  }, [product]);

  if (isLoading && !product) {
    return (
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-4 py-12 md:grid-cols-12 md:px-8">
        <div className="aspect-[4/5] animate-pulse bg-[#EFECE5] md:col-span-7" />
        <div className="h-96 animate-pulse bg-[#EFECE5] md:col-span-5" />
      </div>
    );
  }

  if (!product || (isError && !fallbackProduct)) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="font-mono text-xs tracking-[0.16em] text-[#9E5A38] uppercase">404 · ARCHIVE MISS</p>
        <h1 className="font-display-wide mt-2 text-3xl font-bold uppercase">Garment Not Found</h1>
        <Link
          to="/shop"
          className="ticket-notched mt-6 inline-flex min-h-[44px] items-center bg-[#151413] px-6 py-3 font-mono text-xs tracking-[0.14em] text-[#F7F5F0] uppercase"
        >
          Return to Archive
        </Link>
      </div>
    );
  }

  const activeSizeObj = product.sizes.find((s) => s.label === selectedSize);
  const stockCount = activeSizeObj?.stock ?? 0;
  const saved = isWishlisted(product._id);

  const handleAdd = async () => {
    if (!selectedSize || stockCount <= 0) return;
    setAddState('loading');
    const ok = await addToCart({
      productId: product._id,
      size: selectedSize,
      color: selectedColor || product.colors[0]?.name || 'Obsidian',
    });
    setAddState(ok ? 'done' : 'idle');
    if (ok) {
      window.setTimeout(() => setAddState('idle'), 1400);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 md:px-8 md:py-12">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center justify-between border-b border-[#DFDAD0] pb-4">
        <Link
          to={`/shop?category=${product.category}`}
          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#66615B] uppercase hover:text-[#151413]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to {product.category}
        </Link>
        <span className="font-mono text-[11px] tracking-[0.14em] text-[#66615B] uppercase tabular-nums">
          SKU {product.sku}
        </span>
      </div>

      {/* Editorial 2-Column Split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Stacked 4:5 Gallery synced with selected colorway */}
        <div className="space-y-4 lg:col-span-7">
          {(() => {
            const activeColorImg = product.colors.find((c) => c.name === selectedColor)?.image;
            const galleryImages = activeColorImg
              ? [
                  { url: activeColorImg, alt: `${product.title} in ${selectedColor}` },
                  ...product.images.filter((img) => img.url !== activeColorImg),
                ]
              : product.images;
            return galleryImages.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="aspect-[4/5] w-full overflow-hidden border border-[#DFDAD0] bg-[#EFECE5]"
              >
                <img
                  src={img.url}
                  alt={img.alt || product.title}
                  width={800}
                  height={1000}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ));
          })()}
        </div>

        {/* Sticky Architectural Buy Box */}
        <div className="lg:col-span-5">
          <div className="space-y-6 border border-[#DFDAD0] bg-[#FFFFFF] p-6 lg:sticky lg:top-20 lg:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
                  {product.category} · {product.fabricSpec.gsm}
                </p>
                <h1 className="font-display-wide mt-1.5 text-2xl leading-tight font-bold uppercase sm:text-3xl">
                  {product.title}
                </h1>
              </div>
              <span className="font-mono text-2xl font-bold text-[#151413] tabular-nums">
                {formatUsd(product.price)}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#66615B]">{product.description}</p>

            {/* Woven Garment Label Spec Tag */}
            <KaldorLogo
              variant="label"
              lotCode={product.sku}
              gsmSpec={product.fabricSpec.gsm}
            />

            {/* Color Swatches */}
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em] uppercase">
                <span className="text-[#66615B]">Shade</span>
                <span className="font-semibold text-[#151413]">{selectedColor}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      aria-label={`Select color ${c.name}`}
                      className={cn(
                        'inline-flex min-h-[40px] cursor-pointer items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors',
                        active
                          ? 'border-[#151413] bg-[#F7F5F0] font-semibold'
                          : 'border-[#DFDAD0] bg-[#FFFFFF] hover:border-[#151413]'
                      )}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-[#151413]/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Size Matrix + Size Guide Trigger */}
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.14em] uppercase">
                <span className="text-[#66615B]">Select Size</span>
                <button
                  type="button"
                  onClick={() => setInfoModal('size-guide')}
                  className="cursor-pointer text-[#151413] underline underline-offset-4 hover:text-[#9E5A38]"
                >
                  Size &amp; Fit Guide
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                {product.sizes.map((s) => {
                  const active = selectedSize === s.label;
                  const out = s.stock === 0;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      disabled={out}
                      onClick={() => setSelectedSize(s.label)}
                      className={cn(
                        'min-h-[44px] cursor-pointer border font-mono text-xs font-medium uppercase transition-colors',
                        out
                          ? 'cursor-not-allowed border-[#DFDAD0] bg-[#F7F5F0] text-[#9E978E] line-through'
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
              <p className="mt-2 font-mono text-[11px] tracking-[0.08em] uppercase tabular-nums">
                {stockCount === 0 ? (
                  <span className="text-[#9E5A38]">Currently out of stock in {selectedSize}</span>
                ) : stockCount <= 5 ? (
                  <span className="text-[#9E5A38]">
                    Low Atelier Stock — {stockCount} left in {selectedSize}
                  </span>
                ) : (
                  <span className="text-[#253831]">
                    In Stock — {stockCount} units ready for dispatch
                  </span>
                )}
              </p>
            </div>

            {/* Primary Add to Bag + Save */}
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={stockCount === 0 || addState === 'loading'}
                onClick={handleAdd}
                className="ticket-notched flex min-h-[50px] flex-1 cursor-pointer items-center justify-center gap-2 bg-[#151413] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E5A38] disabled:cursor-not-allowed disabled:bg-[#DFDAD0] disabled:text-[#66615B]"
              >
                {addState === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Adding to Bag...
                  </>
                ) : addState === 'done' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Added to Bag
                  </>
                ) : stockCount === 0 ? (
                  'Out of Stock'
                ) : (
                  `Add to Bag — ${formatUsd(product.price)}`
                )}
              </button>

              <button
                type="button"
                aria-label={saved ? 'Remove from saved' : 'Save garment'}
                onClick={() => void toggleWishlist(product._id)}
                className="flex min-h-[50px] w-[50px] cursor-pointer items-center justify-center border border-[#151413] bg-[#FFFFFF] text-[#151413] hover:bg-[#EFECE5]"
              >
                <Heart
                  className={cn('h-4 w-4', saved && 'fill-[#9E5A38] text-[#9E5A38]')}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="flex items-center gap-2 border-t border-[#DFDAD0] pt-4 font-mono text-[10px] tracking-[0.12em] text-[#66615B] uppercase">
              <ShieldCheck className="h-4 w-4 text-[#253831]" aria-hidden="true" />
              <span>Free shipping over $150 · Promo WINTER10 · 30-day returns</span>
            </div>

            {/* Specification Accordions */}
            <div className="divide-y divide-[#DFDAD0] border-t border-[#DFDAD0]">
              {[
                {
                  id: 'fabric' as const,
                  title: 'Fabric & Thermal Specification',
                  content: (
                    <dl className="space-y-2 font-mono text-xs">
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#66615B]">Weight</dt>
                        <dd className="font-medium text-[#151413]">{product.fabricSpec.gsm}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#66615B]">Composition</dt>
                        <dd className="text-right font-medium text-[#151413]">
                          {product.fabricSpec.material}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#66615B]">Thermal Range</dt>
                        <dd className="font-medium text-[#9E5A38]">
                          {product.fabricSpec.thermalRating}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#66615B]">Care</dt>
                        <dd className="text-right text-[#151413]">{product.fabricSpec.care}</dd>
                      </div>
                    </dl>
                  ),
                },
                {
                  id: 'fit' as const,
                  title: 'Silhouette & Cut',
                  content: (
                    <p className="text-sm text-[#66615B]">
                      {product.fabricSpec.fit}. True to KALDOR architectural sizing—designed to accommodate cold-weather mid-layers cleanly.
                    </p>
                  ),
                },
                {
                  id: 'shipping' as const,
                  title: 'Shipping & Atelier Returns',
                  content: (
                    <p className="text-sm text-[#66615B]">
                      Complimentary tracked dispatch on orders $150+ ($15 flat rate below $150). Use code <strong className="font-mono text-[#151413]">WINTER10</strong> for 10% off.
                    </p>
                  ),
                },
              ].map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id} className="py-3.5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordion(acc.id)}
                      className="flex w-full cursor-pointer items-center justify-between font-mono text-xs font-semibold tracking-[0.12em] text-[#151413] uppercase"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 transition-transform duration-200',
                          isOpen && 'rotate-180'
                        )}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && <div className="mt-3">{acc.content}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-[#DFDAD0] pt-12">
          <h2 className="font-display-wide mb-8 text-2xl font-bold uppercase">
            Pair Within {product.category}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rel) => (
              <ProductCard key={rel._id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
