import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/stores/useStore';
import { formatUsd } from '@/lib/utils';

export function CartDrawer() {
  const navigate = useNavigate();
  const cart = useStore((s) => s.cart);
  const cartOpen = useStore((s) => s.cartOpen);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const updateCartQty = useStore((s) => s.updateCartQty);
  const removeCartItem = useStore((s) => s.removeCartItem);
  const promoCode = useStore((s) => s.promoCode);
  const setPromoCode = useStore((s) => s.setPromoCode);
  const pushToast = useStore((s) => s.pushToast);

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((cart.subtotal / cart.freeShippingThreshold) * 100)
  );
  const promoApplied = promoCode === 'WINTER10';
  const discount = promoApplied ? Math.round(cart.subtotal * 0.1) : 0;
  const finalTotal = Math.max(0, cart.subtotal - discount + cart.shippingCost);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoCode('');
      setPromoError('');
      return;
    }
    if (cleaned === 'WINTER10') {
      setPromoCode('WINTER10');
      setPromoError('');
      pushToast({ title: 'Promo WINTER10 applied', detail: '10% archive discount active', tone: 'cedar' });
    } else {
      setPromoError('Invalid code. Try WINTER10 for 10% off.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-[#151413]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-[#DFDAD0] bg-[#F7F5F0] text-[#151413] transition-transform duration-300 ease-[var(--ease-sheet)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFDAD0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#151413]" aria-hidden="true" />
            <h2 className="font-mono text-xs font-semibold tracking-[0.16em] uppercase tabular-nums">
              YOUR BAG [{cart.itemCount}]
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={() => setCartOpen(false)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center border border-transparent text-[#151413] hover:border-[#DFDAD0]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* $150 Free Shipping Progress Bar */}
        <div className="border-b border-[#DFDAD0] bg-[#EFECE5] px-6 py-3.5">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.1em] uppercase tabular-nums">
            {cart.amountToFreeShipping > 0 ? (
              <span>
                Add <strong className="text-[#9E5A38]">{formatUsd(cart.amountToFreeShipping)}</strong> for free Alpine shipping
              </span>
            ) : (
              <span className="font-semibold text-[#253831]">
                Complimentary Alpine Shipping Unlocked
              </span>
            )}
            <span className="text-[#66615B]">{progressPct}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#DFDAD0]">
            <div
              className="h-full bg-[#9E5A38] transition-[width] duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="border border-[#DFDAD0] bg-[#EFECE5] px-6 py-8">
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#66615B] uppercase">
                  BAG EMPTY
                </p>
                <p className="font-display-wide mt-2 text-lg font-bold uppercase">
                  No garments selected
                </p>
                <p className="mt-1.5 max-w-[28ch] text-sm text-[#66615B]">
                  Explore 520 GSM fleece, extra-fine merino, and thermal outerwear.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/shop');
                  }}
                  className="ticket-notched mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 bg-[#151413] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E5A38]"
                >
                  Browse Archive
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[#DFDAD0]">
              {cart.items.map((item) => {
                const itemId = item._id || `${item.productId}-${item.size}`;
                return (
                  <li key={itemId} className="flex gap-4 py-4">
                    <div className="h-24 w-20 shrink-0 overflow-hidden border border-[#DFDAD0] bg-[#EFECE5]">
                      <img
                        src={item.image}
                        alt={item.title}
                        width={80}
                        height={96}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              setCartOpen(false);
                              navigate(`/product/${item.slug}`);
                            }}
                            className="cursor-pointer truncate text-left text-sm font-semibold text-[#151413] hover:text-[#9E5A38]"
                          >
                            {item.title}
                          </button>
                          <p className="mt-0.5 font-mono text-[11px] tracking-[0.08em] text-[#66615B] uppercase">
                            {item.size} · {item.color}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-semibold tabular-nums">
                          {formatUsd(item.price * item.quantity)}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#DFDAD0] bg-[#FFFFFF]">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.title} quantity`}
                            onClick={() =>
                              item._id && void updateCartQty(item._id, item.quantity - 1)
                            }
                            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#151413] hover:bg-[#EFECE5]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[2rem] text-center font-mono text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.title} quantity`}
                            onClick={() =>
                              item._id && void updateCartQty(item._id, item.quantity + 1)
                            }
                            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#151413] hover:bg-[#EFECE5]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.title}`}
                          onClick={() => item._id && void removeCartItem(item._id)}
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

        {/* Footer Totals & Promo */}
        {cart.items.length > 0 && (
          <div className="border-t border-[#DFDAD0] bg-[#FFFFFF] px-6 py-5">
            <form onSubmit={handleApplyPromo} className="mb-4">
              <label htmlFor="cart-promo" className="block font-mono text-[10px] tracking-[0.14em] text-[#66615B] uppercase">
                Promo Code (Try WINTER10)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="cart-promo"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="WINTER10"
                  className="min-h-[40px] flex-1 border border-[#DFDAD0] bg-[#F7F5F0] px-3 font-mono text-xs text-[#151413] uppercase placeholder:text-[#66615B]"
                />
                <button
                  type="submit"
                  className="min-h-[40px] cursor-pointer border border-[#151413] bg-[#151413] px-4 font-mono text-xs tracking-[0.12em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E5A38] hover:border-[#9E5A38]"
                >
                  Apply
                </button>
              </div>
              {promoError && (
                <p className="mt-1 font-mono text-[11px] text-[#9E5A38]">{promoError}</p>
              )}
            </form>

            <div className="space-y-1.5 border-t border-[#DFDAD0] pt-3 font-mono text-xs tabular-nums">
              <div className="flex justify-between text-[#66615B]">
                <span>SUBTOTAL</span>
                <span>{formatUsd(cart.subtotal)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-[#9E5A38]">
                  <span>WINTER10 (-10%)</span>
                  <span>-{formatUsd(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#66615B]">
                <span>SHIPPING</span>
                <span>{cart.shippingCost === 0 ? 'FREE' : formatUsd(cart.shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-[#151413] pt-2 text-sm font-bold text-[#151413]">
                <span>ESTIMATED TOTAL</span>
                <span>{formatUsd(finalTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
              className="ticket-notched mt-4 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-[#151413] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E5A38]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
