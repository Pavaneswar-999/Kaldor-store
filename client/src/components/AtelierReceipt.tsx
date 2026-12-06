import { Check, Download } from 'lucide-react';
import { useMemo } from 'react';
import { KaldorMonogram } from './KaldorLogo';

export interface ReceiptLineItem {
  code: string;
  title: string;
  size: string;
  price: number;
  quantity?: number;
  selected?: boolean;
}

interface AtelierReceiptProps {
  ticketNumber: string;
  heading: string;
  subheading?: string;
  items: ReceiptLineItem[];
  subtotal: number;
  discount: number;
  discountLabel?: string;
  shippingCost?: number;
  total: number;
  primaryCtaLabel?: string;
  onPrimaryCta?: () => void;
  primaryBusy?: boolean;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  enableDownload?: boolean;
  metaNote?: string;
}

function DeterministicBarcode({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const result: Array<{ x: number; w: number }> = [];
    let cursor = 0;
    for (let i = 0; i < 42; i++) {
      hash = Math.imul(hash ^ (i + 13), 2654435761) >>> 0;
      const w = (hash % 3) + 1;
      const gap = ((hash >> 3) % 2) + 1.5;
      if (cursor + w <= 220) {
        result.push({ x: cursor, w });
      }
      cursor += w + gap;
    }
    return result;
  }, [seed]);

  return (
    <div className="flex flex-col items-center gap-1 pt-2">
      <svg
        viewBox="0 0 220 34"
        className="h-8 w-full max-w-[220px] text-[#151413]"
        aria-label={`Atelier barcode ${seed}`}
        role="img"
      >
        {bars.map((bar, idx) => (
          <rect key={idx} x={bar.x} y={0} width={bar.w} height={34} fill="currentColor" />
        ))}
      </svg>
      <span className="font-mono text-[10px] tracking-[0.22em] text-[#66615B] uppercase tabular-nums">
        {seed}
      </span>
    </div>
  );
}

export function AtelierReceipt({
  ticketNumber,
  heading,
  subheading,
  items,
  subtotal,
  discount,
  discountLabel = 'FULL LOOK -10% (WINTER10)',
  shippingCost = 0,
  total,
  primaryCtaLabel,
  onPrimaryCta,
  primaryBusy = false,
  secondaryActionLabel,
  onSecondaryAction,
  enableDownload = false,
  metaNote = 'ALL PRICES WHOLE-DOLLAR USD · ARCHIVAL DISPATCH',
}: AtelierReceiptProps) {
  const handleDownload = () => {
    const lines = [
      '========================================',
      'KALDOR ATELIER · THERMAL GARMENT RECEIPT',
      `TICKET / REF : ${ticketNumber}`,
      `ISSUE        : ${heading}`,
      ...(subheading ? [`DETAIL       : ${subheading}`] : []),
      '----------------------------------------',
      ...items.map((item) => {
        const qty = item.quantity ?? 1;
        const linePrice = item.price * qty;
        return `${item.code.padEnd(2, '0')} ${item.title.toUpperCase()} [${item.size}] x${qty} ... $${linePrice}`;
      }),
      '----------------------------------------',
      `SUBTOTAL     : $${subtotal}`,
      ...(discount > 0 ? [`${discountLabel} : -$${discount}`] : []),
      `SHIPPING     : ${shippingCost === 0 ? 'FREE' : `$${shippingCost}`}`,
      `TOTAL        : $${total}`,
      '========================================',
      metaNote,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KALDOR-${ticketNumber.replace(/[^A-Z0-9-]/gi, '')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="receipt-perforated my-2 border-x border-[#DFDAD0] bg-[#FFFFFF] px-5 py-6 text-[#151413]">
      {/* Ticket Header */}
      <div className="flex items-start justify-between gap-3 pb-3">
        <div className="flex items-center gap-2">
          <KaldorMonogram className="h-4 w-4 text-[#151413]" />
          <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-[#66615B] uppercase">
            KALDOR ATELIER · TICKET · DROP 04
          </span>
        </div>
        <span className="border border-[#9E5A38] bg-[#F7F5F0] px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#9E5A38] tabular-nums">
          {ticketNumber}
        </span>
      </div>

      <div className="border-t border-dashed border-[#DFDAD0] py-3">
        <p className="font-display-wide text-sm font-bold tracking-[0.06em] uppercase">
          {heading}
        </p>
        {subheading && (
          <p className="mt-0.5 font-mono text-[11px] text-[#66615B]">{subheading}</p>
        )}
      </div>

      {/* Itemized Garment Rows */}
      <div className="border-t border-dashed border-[#DFDAD0] py-3">
        <ul className="space-y-2.5">
          {items.map((item) => {
            const qty = item.quantity ?? 1;
            const lineTotal = item.price * qty;
            return (
              <li
                key={`${item.code}-${item.title}-${item.size}`}
                className="flex items-baseline justify-between gap-3 font-mono text-xs tabular-nums"
              >
                <div className="flex min-w-0 items-baseline gap-2">
                  <span className="text-[#66615B]">{item.code}</span>
                  <span className="truncate font-medium text-[#151413]">
                    {item.title.toUpperCase()}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-0.5 border border-[#DFDAD0] bg-[#F7F5F0] px-1.5 py-0.5 text-[10px] text-[#151413]">
                    {item.size}
                    {item.selected !== false && (
                      <Check className="h-2.5 w-2.5 text-[#9E5A38]" aria-hidden="true" />
                    )}
                  </span>
                  {qty > 1 && <span className="text-[10px] text-[#66615B]">×{qty}</span>}
                </div>
                <span className="shrink-0 font-medium text-[#151413]">${lineTotal}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Totals */}
      <div className="space-y-1.5 border-t border-dashed border-[#DFDAD0] py-3 font-mono text-xs tabular-nums">
        <div className="flex items-center justify-between text-[#66615B]">
          <span>SUBTOTAL</span>
          <span>${subtotal}</span>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between text-[#9E5A38]">
            <span>{discountLabel}</span>
            <span>-${discount}</span>
          </div>
        )}
        <div className="flex items-center justify-between text-[#66615B]">
          <span>SHIPPING</span>
          <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost}`}</span>
        </div>
        <div className="flex items-center justify-between border-t border-[#151413] pt-2 text-sm font-bold text-[#151413]">
          <span>TOTAL</span>
          <span>${total}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2.5 pt-2">
        {primaryCtaLabel && onPrimaryCta && (
          <button
            type="button"
            disabled={primaryBusy}
            onClick={onPrimaryCta}
            className="ticket-notched flex min-h-[44px] w-full cursor-pointer items-center justify-center bg-[#151413] px-5 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors duration-200 hover:bg-[#9E5A38] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {primaryBusy ? 'ADDING TO BAG...' : primaryCtaLabel}
          </button>
        )}

        <div className="flex items-center justify-between gap-3">
          {secondaryActionLabel && onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="cursor-pointer font-mono text-[11px] tracking-[0.14em] text-[#66615B] uppercase underline underline-offset-4 transition-colors hover:text-[#151413]"
            >
              {secondaryActionLabel}
            </button>
          )}
          {enableDownload && (
            <button
              type="button"
              onClick={handleDownload}
              className="ml-auto inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#151413] bg-[#F7F5F0] px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] text-[#151413] uppercase transition-colors hover:bg-[#151413] hover:text-[#F7F5F0]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Receipt
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 border-t border-dashed border-[#DFDAD0] pt-3">
        <DeterministicBarcode
          seed={ticketNumber.startsWith('KLD-') ? ticketNumber : `KLD-${ticketNumber}`}
        />
      </div>
    </div>
  );
}
