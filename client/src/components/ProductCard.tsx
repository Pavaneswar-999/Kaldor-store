import { Heart } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cn, formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';
import type { Product } from '@/types';

export function ProductCard({ product }: { product: Product }) {
  const addToCart = useStore((s) => s.addToCart);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const isWishlisted = useStore((s) => s.isWishlisted);

  const [hovered, setHovered] = useState(false);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [hoveredColorIdx, setHoveredColorIdx] = useState<number | null>(null);
  const [addingSize, setAddingSize] = useState<string | null>(null);

  const activeColorIdx = hoveredColorIdx ?? selectedColorIdx;
  const activeColor = product.colors[activeColorIdx] ?? product.colors[0];

  // Primary card thumbnail ALWAYS belongs to this product's active colorway (never cross-SKU).
  const colorPrimaryImage = activeColor?.image || product.images[0]?.url;
  // Secondary hover view ONLY triggers on general card hover (when not actively previewing a swatch)
  const secondaryImage = product.images[1]?.url || colorPrimaryImage;
  const showSecondary =
    hovered &&
    hoveredColorIdx === null &&
    Boolean(secondaryImage) &&
    secondaryImage !== colorPrimaryImage;

  const saved = isWishlisted(product._id);

  const handleQuickAdd = async (sizeLabel: string) => {
    setAddingSize(sizeLabel);
    await addToCart({
      productId: product._id,
      size: sizeLabel,
      color: activeColor?.name ?? 'Obsidian',
    });
    setAddingSize(null);
  };

  return (
    <article
      data-flip-id={product._id}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setHoveredColorIdx(null);
      }}
      className="group flex flex-col border border-[#DFDAD0] bg-[#FFFFFF]"
    >
      {/* 4:5 Uniform Warm-Stone Studio Image Stage (Clean Full-Frame Garment Photography) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[#DFDAD0] bg-[#EFECE5]">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={colorPrimaryImage}
            alt={product.images[0]?.alt || product.title}
            width={640}
            height={800}
            loading="lazy"
            decoding="async"
            className={cn(
              'h-full w-full object-cover object-top transition-opacity duration-500 ease-[var(--ease-silk)]',
              showSecondary ? 'opacity-0' : 'opacity-100'
            )}
          />
          {secondaryImage && secondaryImage !== colorPrimaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.title} alternate detail view`}
              width={640}
              height={800}
              loading="lazy"
              decoding="async"
              className={cn(
                'absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ease-[var(--ease-silk)]',
                showSecondary ? 'opacity-100' : 'opacity-0'
              )}
            />
          )}
        </Link>

        {/* GSM Micro-Tag */}
        <span className="pointer-events-none absolute top-3 left-3 border border-[#DFDAD0] bg-[#F7F5F0]/92 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-[#151413] uppercase">
          {product.fabricSpec.gsm}
        </span>

        {/* Wishlist Heart */}
        <button
          type="button"
          aria-label={saved ? `Remove ${product.title} from saved` : `Save ${product.title}`}
          onClick={() => void toggleWishlist(product._id)}
          className="absolute top-2.5 right-2.5 flex h-9 w-9 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#F7F5F0]/90 text-[#151413] transition-colors hover:border-[#151413]"
        >
          <Heart
            className={cn('h-4 w-4', saved && 'fill-[#9E5A38] text-[#9E5A38]')}
            aria-hidden="true"
          />
        </button>

        {/* Quick-Size Hover Tray (Desktop) */}
        <div
          className={cn(
            'absolute right-0 bottom-0 left-0 hidden border-t border-[#DFDAD0] bg-[#F7F5F0]/95 p-2.5 backdrop-blur-xs transition-transform duration-300 ease-[var(--ease-silk)] md:block',
            hovered ? 'translate-y-0' : 'translate-y-full'
          )}
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-[9px] tracking-[0.14em] text-[#66615B] uppercase">
              QUICK ADD
            </span>
            <div className="flex flex-wrap gap-1">
              {product.sizes.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  disabled={s.stock === 0 || addingSize === s.label}
                  onClick={() => void handleQuickAdd(s.label)}
                  className={cn(
                    'min-h-[28px] cursor-pointer border px-2 font-mono text-[10px] uppercase transition-colors',
                    s.stock === 0
                      ? 'cursor-not-allowed border-[#DFDAD0] text-[#9E978E] line-through'
                      : 'border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] hover:border-[#151413] hover:bg-[#151413] hover:text-[#F7F5F0]'
                  )}
                >
                  {addingSize === s.label ? '...' : s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Architectural Metadata Footer */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link
              to={`/product/${product.slug}`}
              className="text-sm leading-snug font-semibold text-[#151413] hover:text-[#9E5A38]"
            >
              {product.title}
            </Link>
            <span className="shrink-0 font-mono text-sm font-bold text-[#151413] tabular-nums">
              {formatUsd(product.price)}
            </span>
          </div>
          <p className="mt-1 line-clamp-1 font-mono text-[11px] text-[#66615B]">
            {product.fabricSpec.material}
          </p>
        </div>

        {/* Strict Same-Garment Interactive Color Dots + Thermal Signal */}
        <div className="mt-3 flex items-center justify-between border-t border-[#DFDAD0] pt-3">
          <div className="flex items-center gap-2" role="group" aria-label={`Colorways for ${product.title}`}>
            {product.colors.map((c, idx) => {
              const isSelected = activeColorIdx === idx;
              return (
                <button
                  key={c.name}
                  type="button"
                  title={c.name}
                  aria-label={`Select colorway ${c.name}`}
                  aria-pressed={selectedColorIdx === idx}
                  onMouseEnter={() => setHoveredColorIdx(idx)}
                  onMouseLeave={() => setHoveredColorIdx(null)}
                  onClick={() => setSelectedColorIdx(idx)}
                  className={cn(
                    'h-3.5 w-3.5 cursor-pointer rounded-full border border-[#151413]/25 transition-transform',
                    isSelected && 'scale-110 ring-1 ring-[#151413] ring-offset-2 ring-offset-[#FFFFFF]'
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
          <span className="font-mono text-[10px] tracking-[0.12em] text-[#66615B] uppercase tabular-nums">
            {product.totalStock > 0 ? product.fabricSpec.thermalRating : 'SOLD OUT'}
          </span>
        </div>
      </div>
    </article>
  );
}
