import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { cn, formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useStore((s) => s.cart);
  const user = useStore((s) => s.user);
  const promoCode = useStore((s) => s.promoCode);
  const setPromoCode = useStore((s) => s.setPromoCode);
  const refreshCart = useStore((s) => s.refreshCart);
  const pushToast = useStore((s) => s.pushToast);

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('+1 212 555 0194');
  const [line1, setLine1] = useState('418 Mercer Street, Apt 4B');
  const [city, setCity] = useState('New York');
  const [state, setState] = useState('NY');
  const [postalCode, setPostalCode] = useState('10013');
  const [country, setCountry] = useState('United States');
  const [paymentMethod, setPaymentMethod] = useState<'card_demo' | 'upi_demo' | 'cod'>('card_demo');
  const [promoInput, setPromoInput] = useState(promoCode);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.title = 'Checkout — KALDOR';
  }, []);

  useEffect(() => {
    if (user) {
      setName((n) => n || user.name);
      setEmail((e) => e || user.email);
    }
  }, [user]);

  const promoApplied = promoCode === 'WINTER10';
  const discount = promoApplied ? Math.round(cart.subtotal * 0.1) : 0;
  const total = Math.max(0, cart.subtotal - discount + cart.shippingCost);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.items.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
        shippingAddress: {
          line1: line1.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
        },
        paymentMethod,
        promoCode: promoApplied ? 'WINTER10' : undefined,
      });

      await refreshCart();
      setPromoCode('');
      pushToast({
        title: `Order ${res.order.orderNumber} placed`,
        detail: 'Live tracking ledger created',
        tone: 'cedar',
      });
      navigate(`/track/${res.order.orderNumber}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Checkout failed. Please review fields.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="font-mono text-xs tracking-[0.16em] text-[#9E5A38] uppercase">
          DEMO CHECKOUT
        </p>
        <h1 className="font-display-wide mt-2 text-3xl font-bold uppercase">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-[#66615B]">
          Select garments from the Runway or Archive before proceeding to dispatch checkout.
        </p>
        <Link
          to="/shop"
          className="ticket-notched mt-6 inline-flex min-h-[46px] items-center gap-2 bg-[#151413] px-6 py-3 font-mono text-xs tracking-[0.14em] text-[#F7F5F0] uppercase"
        >
          Shop Archive
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-8 md:py-14">
      <div className="mb-8 border-b border-[#DFDAD0] pb-6">
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
          SANDBOX / DEMO CHECKOUT · ATOMIC STOCK VERIFICATION
        </p>
        <h1 className="font-display-wide mt-1.5 text-3xl font-bold uppercase md:text-4xl">
          Atelier Dispatch Checkout
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Shipping & Payment */}
        <div className="space-y-8 lg:col-span-7">
          {errorMsg && (
            <div role="alert" className="border border-[#9E5A38] bg-[#9E5A38]/10 px-4 py-3 font-mono text-xs text-[#9E5A38]">
              {errorMsg}
            </div>
          )}

          <section className="border border-[#DFDAD0] bg-[#FFFFFF] p-6">
            <h2 className="font-mono text-xs font-semibold tracking-[0.16em] uppercase">
              01 · Recipient Details
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="co-name" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-email" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  Email Address
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  Phone Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
            </div>
          </section>

          <section className="border border-[#DFDAD0] bg-[#FFFFFF] p-6">
            <h2 className="font-mono text-xs font-semibold tracking-[0.16em] uppercase">
              02 · Shipping Destination
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="co-line1" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  Street Address
                </label>
                <input
                  id="co-line1"
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-city" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  City
                </label>
                <input
                  id="co-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-state" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  State / Region
                </label>
                <input
                  id="co-state"
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-zip" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  Postal Code
                </label>
                <input
                  id="co-zip"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="co-country" className="block font-mono text-[11px] text-[#66615B] uppercase">
                  Country
                </label>
                <input
                  id="co-country"
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-3.5 text-sm"
                />
              </div>
            </div>
          </section>

          <section className="border border-[#DFDAD0] bg-[#FFFFFF] p-6">
            <h2 className="font-mono text-xs font-semibold tracking-[0.16em] uppercase">
              03 · Demo Payment Method (No Real Charge)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { id: 'card_demo' as const, label: 'Card (Sandbox)', sub: 'Instant paid ledger' },
                { id: 'upi_demo' as const, label: 'Express / UPI Demo', sub: 'Instant paid ledger' },
                { id: 'cod' as const, label: 'Cash on Delivery', sub: 'Settle at reception' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={cn(
                    'min-h-[68px] cursor-pointer border p-3.5 text-left transition-colors',
                    paymentMethod === m.id
                      ? 'border-[#151413] bg-[#EFECE5]'
                      : 'border-[#DFDAD0] bg-[#F7F5F0] hover:border-[#151413]'
                  )}
                >
                  <p className="font-mono text-xs font-semibold uppercase">{m.label}</p>
                  <p className="mt-1 text-xs text-[#66615B]">{m.sub}</p>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-6 lg:sticky lg:top-20">
            <h2 className="font-mono text-xs font-semibold tracking-[0.16em] uppercase">
              Order Summary [{cart.itemCount}]
            </h2>

            <ul className="mt-4 divide-y divide-[#DFDAD0]">
              {cart.items.map((item) => (
                <li
                  key={item._id || `${item.productId}-${item.size}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-14 w-11 shrink-0 border border-[#DFDAD0] bg-[#EFECE5]">
                      <img
                        src={item.image}
                        alt={item.title}
                        width={44}
                        height={56}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{item.title}</p>
                      <p className="font-mono text-[11px] text-[#66615B]">
                        {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold tabular-nums">
                    {formatUsd(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex gap-2 border-t border-[#DFDAD0] pt-4">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo (WINTER10)"
                aria-label="Promo code"
                className="min-h-[40px] flex-1 border border-[#DFDAD0] bg-[#F7F5F0] px-3 font-mono text-xs uppercase"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = promoInput.trim().toUpperCase();
                  if (clean === 'WINTER10' || clean === '') {
                    setPromoCode(clean);
                    setErrorMsg('');
                  } else {
                    setErrorMsg('Invalid promo code. Use WINTER10.');
                  }
                }}
                className="min-h-[40px] cursor-pointer border border-[#151413] px-4 font-mono text-xs uppercase hover:bg-[#151413] hover:text-[#F7F5F0]"
              >
                Apply
              </button>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#DFDAD0] pt-4 font-mono text-xs tabular-nums">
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
              <div className="flex justify-between border-t border-[#151413] pt-3 text-base font-bold text-[#151413]">
                <span>TOTAL</span>
                <span>{formatUsd(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="ticket-notched mt-6 flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 bg-[#151413] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:bg-[#9E5A38] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {submitting ? 'Confirming Order...' : `Confirm Order — ${formatUsd(total)}`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[10px] text-[#66615B] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#253831]" aria-hidden="true" />
              Demo order creates live MongoDB tracking ledger
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
