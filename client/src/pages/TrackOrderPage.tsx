import { Check, MapPin, Package, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AtelierReceipt } from '@/components/AtelierReceipt';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Order, OrderStatus } from '@/types';

const STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'placed', label: 'Order Placed' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'packed', label: 'Packed at Atelier' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'delivered', label: 'Delivered' },
];

const SAMPLE_CODES = ['KLD-2026-4821', 'KLD-2026-4819', 'KLD-2026-4790'];

export default function TrackOrderPage() {
  const { orderNumber: paramCode } = useParams();
  const navigate = useNavigate();

  const [codeInput, setCodeInput] = useState(paramCode ?? 'KLD-2026-4821');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const lookup = useCallback(async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.trackOrder(clean);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setErrorMsg(
        err instanceof Error ? err.message : `No order found matching ${clean}.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const target = paramCode || 'KLD-2026-4821';
    document.title = `Track ${target} — KALDOR`;
    setCodeInput(target);
    void lookup(target);
  }, [paramCode, lookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = codeInput.trim().toUpperCase();
    if (!clean) return;
    navigate(`/track/${clean}`);
  };

  const currentStepIndex = order
    ? STEPS.findIndex((s) => s.status === order.status)
    : -1;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 md:px-8 md:py-14">
      <div className="border-b border-[#DFDAD0] pb-8">
        <p className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
          LIVE ARCHIVE DISPATCH LEDGER
        </p>
        <h1 className="font-display-wide mt-2 text-[clamp(2rem,3.6vw,3.25rem)] leading-none font-bold uppercase">
          Track Your Order
        </h1>

        <form onSubmit={handleSubmit} className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row">
          <div className="flex min-h-[46px] flex-1 items-center gap-2.5 border border-[#DFDAD0] bg-[#FFFFFF] px-3.5 focus-within:border-[#151413]">
            <Search className="h-4 w-4 text-[#66615B]" aria-hidden="true" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Enter order code (e.g. KLD-2026-4821)"
              aria-label="Order tracking code"
              className="w-full bg-transparent font-mono text-sm text-[#151413] uppercase focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="ticket-notched min-h-[46px] cursor-pointer bg-[#151413] px-6 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38]"
          >
            Locate Parcel
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.14em] text-[#66615B] uppercase">
            Sample References:
          </span>
          {SAMPLE_CODES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => navigate(`/track/${code}`)}
              className={cn(
                'cursor-pointer border px-2.5 py-1 font-mono text-[11px] uppercase tabular-nums transition-colors',
                order?.orderNumber === code
                  ? 'border-[#151413] bg-[#151413] text-[#F7F5F0]'
                  : 'border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] hover:border-[#151413]'
              )}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="h-80 animate-pulse bg-[#EFECE5] lg:col-span-7" />
          <div className="h-80 animate-pulse bg-[#EFECE5] lg:col-span-5" />
        </div>
      ) : errorMsg ? (
        <div className="mt-10 border border-[#DFDAD0] bg-[#EFECE5] px-6 py-14 text-center">
          <p className="font-mono text-xs tracking-[0.16em] text-[#9E5A38] uppercase">
            TRACKING CODE NOT FOUND
          </p>
          <p className="mt-2 text-base font-semibold">{errorMsg}</p>
          <p className="mt-1 text-sm text-[#66615B]">
            Verify the KLD-2026-XXXX format or select one of the seeded reference orders above.
          </p>
        </div>
      ) : order ? (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: 5-Step Progress + Timestamped Tracking Ledger */}
          <div className="space-y-8 lg:col-span-7">
            <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDAD0] pb-4">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[#66615B] uppercase">
                    DISPATCH STATUS
                  </span>
                  <h2 className="font-display-wide mt-1 text-2xl font-bold uppercase">
                    {order.status === 'cancelled'
                      ? 'Order Cancelled'
                      : STEPS[currentStepIndex]?.label || order.status}
                  </h2>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <p className="text-[#66615B]">DESTINATION</p>
                  <p className="font-semibold text-[#151413]">
                    {order.destinationSummary || 'Zurich Direct'}
                  </p>
                </div>
              </div>

              {/* 5-Step Progress Stepper */}
              <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {STEPS.map((step, idx) => {
                  const done =
                    order.status !== 'cancelled' && currentStepIndex >= idx;
                  const active =
                    order.status !== 'cancelled' && currentStepIndex === idx;
                  return (
                    <li
                      key={step.status}
                      className={cn(
                        'border p-3 transition-colors',
                        active
                          ? 'border-[#9E5A38] bg-[#F7F5F0]'
                          : done
                            ? 'border-[#151413] bg-[#151413] text-[#F7F5F0]'
                            : 'border-[#DFDAD0] bg-[#FFFFFF] text-[#66615B]'
                      )}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
                        <span>0{idx + 1}</span>
                        {done && (
                          <Check
                            className={cn(
                              'h-3.5 w-3.5',
                              active ? 'text-[#9E5A38]' : 'text-[#F7F5F0]'
                            )}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-2 font-mono text-[11px] font-semibold uppercase">
                        {step.label}
                      </p>
                    </li>
                  );
                })}
              </ol>

              <p className="mt-4 font-mono text-xs text-[#66615B] tabular-nums">
                ESTIMATED DELIVERY:{' '}
                <strong className="text-[#151413]">
                  {new Date(order.estimatedDelivery).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </strong>
              </p>
            </div>

            {/* Timestamped Tracking History */}
            <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-6">
              <div className="flex items-center gap-2 border-b border-[#DFDAD0] pb-4">
                <Package className="h-4 w-4 text-[#9E5A38]" aria-hidden="true" />
                <h3 className="font-mono text-xs font-semibold tracking-[0.14em] uppercase">
                  Timestamped Telemetry Ledger
                </h3>
              </div>

              <ol className="mt-5 space-y-5 border-l border-[#DFDAD0] pl-5">
                {[...order.trackingHistory].reverse().map((evt, idx) => (
                  <li key={`${evt.status}-${idx}`} className="relative">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full border border-[#F7F5F0]',
                        idx === 0 ? 'bg-[#9E5A38]' : 'bg-[#151413]'
                      )}
                    />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono text-xs font-bold tracking-[0.12em] uppercase">
                        {evt.status}
                      </span>
                      <span className="font-mono text-[11px] text-[#66615B] tabular-nums">
                        {new Date(evt.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#151413]">{evt.note}</p>
                    <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-[#66615B]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {evt.location}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right: Reusable Perforated Atelier Receipt */}
          <div className="lg:col-span-5">
            <AtelierReceipt
              ticketNumber={order.orderNumber}
              heading="DISPATCH RECEIPT"
              subheading={`PAYMENT: ${order.paymentStatus.toUpperCase()} · ${order.destinationSummary ?? ''}`}
              items={order.items.map((i, idx) => ({
                code: String(idx + 1).padStart(2, '0'),
                title: i.title,
                size: i.size,
                price: i.price,
                quantity: i.quantity,
                selected: true,
              }))}
              subtotal={order.subtotal}
              discount={order.discount}
              discountLabel={
                order.promoCode ? `${order.promoCode} (-10%)` : 'PROMO DISCOUNT'
              }
              shippingCost={order.shippingCost}
              total={order.total}
              enableDownload
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
