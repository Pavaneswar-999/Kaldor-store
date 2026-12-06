import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useStore } from '@/stores/useStore';

export function InfoModals() {
  const infoModal = useStore((s) => s.infoModal);
  const setInfoModal = useStore((s) => s.setInfoModal);

  useEffect(() => {
    if (!infoModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInfoModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [infoModal, setInfoModal]);

  if (!infoModal) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#151413]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setInfoModal(null);
      }}
    >
      <div className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto border border-[#151413] bg-[#F7F5F0] p-6 text-[#151413] sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#DFDAD0] pb-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#66615B] uppercase">
              KALDOR ATELIER · SPECIFICATION
            </p>
            <h2 id="info-modal-title" className="font-display-wide mt-1 text-2xl font-bold tracking-tight uppercase">
              {infoModal === 'size-guide' && 'Size & Fit Architecture'}
              {infoModal === 'materials' && 'Materials, GSM & Care'}
              {infoModal === 'shipping' && 'Shipping & Returns'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => setInfoModal(null)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF] text-[#151413] transition-colors hover:border-[#151413]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {infoModal === 'size-guide' && (
          <div className="mt-5 space-y-5 text-sm">
            <p className="text-[#66615B]">
              Heavyweight 520 GSM hoodies are engineered on a boxy dropped-shoulder block. Overcoats allow clean layering over knitwear without sizing up. Measurements in centimeters (inches in parentheses).
            </p>
            <div className="overflow-x-auto border border-[#DFDAD0] bg-[#FFFFFF]">
              <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#DFDAD0] bg-[#EFECE5] text-[#151413]">
                    <th className="px-4 py-3 font-semibold uppercase">Size</th>
                    <th className="px-4 py-3 font-semibold uppercase">Chest (cm / in)</th>
                    <th className="px-4 py-3 font-semibold uppercase">Shoulder</th>
                    <th className="px-4 py-3 font-semibold uppercase">Length</th>
                    <th className="px-4 py-3 font-semibold uppercase">Sleeve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFDAD0]">
                  <tr>
                    <td className="px-4 py-3 font-bold">S</td>
                    <td className="px-4 py-3">116 cm (45.7&Prime;)</td>
                    <td className="px-4 py-3">54 cm</td>
                    <td className="px-4 py-3">66 cm</td>
                    <td className="px-4 py-3">61 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold">M</td>
                    <td className="px-4 py-3">122 cm (48.0&Prime;)</td>
                    <td className="px-4 py-3">56 cm</td>
                    <td className="px-4 py-3">68 cm</td>
                    <td className="px-4 py-3">62.5 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold">L</td>
                    <td className="px-4 py-3">128 cm (50.4&Prime;)</td>
                    <td className="px-4 py-3">58 cm</td>
                    <td className="px-4 py-3">70 cm</td>
                    <td className="px-4 py-3">64 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-bold">XL</td>
                    <td className="px-4 py-3">134 cm (52.8&Prime;)</td>
                    <td className="px-4 py-3">60 cm</td>
                    <td className="px-4 py-3">72 cm</td>
                    <td className="px-4 py-3">65.5 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="font-mono text-xs text-[#66615B]">
              HEADWEAR: Valen Balaclava, Kors Monkey Cap, and Fisherman Beanies ship in articulated One Size (fits 54–62 cm crown circumference).
            </p>
          </div>
        )}

        {infoModal === 'materials' && (
          <div className="mt-5 space-y-4 text-sm">
            <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between font-mono text-xs uppercase">
                <span className="font-bold text-[#151413]">520 GSM Loopback Cotton</span>
                <span className="text-[#9E5A38] tabular-nums">-6°C to 12°C</span>
              </div>
              <p className="mt-2 text-[#66615B]">
                Custom-knitted diagonal loopback fleece milled from long-staple combed organic cotton. High-density rib cuffs retain structure after cold gentle wash and flat drying.
              </p>
            </div>
            <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between font-mono text-xs uppercase">
                <span className="font-bold text-[#151413]">19.5μm Extra-Fine Merino &amp; Alpaca</span>
                <span className="text-[#9E5A38] tabular-nums">-22°C to 8°C</span>
              </div>
              <p className="mt-2 text-[#66615B]">
                Italian worsted-spun merino and brushed Peruvian baby alpaca deliver high thermal retention with zero skin prickle. Air between wears; cold hand wash in wool detergent and reshape flat.
              </p>
            </div>
            <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between font-mono text-xs uppercase">
                <span className="font-bold text-[#151413]">780 GSM Double-Faced Wool &amp; 3L Shells</span>
                <span className="text-[#9E5A38] tabular-nums">-25°C to 8°C</span>
              </div>
              <p className="mt-2 text-[#66615B]">
                Split-layer virgin wool melton with hand-felled seams and 20,000mm membrane shells engineered for sustained alpine sleet and sub-zero wind chill.
              </p>
            </div>
          </div>
        )}

        {infoModal === 'shipping' && (
          <div className="mt-5 space-y-4 text-sm">
            <div className="border border-[#DFDAD0] bg-[#EFECE5] p-4 font-mono text-xs tabular-nums">
              <p className="font-bold text-[#151413] uppercase">
                COMPLIMENTARY ALPINE DISPATCH OVER $150
              </p>
              <p className="mt-1 text-[#66615B]">
                Orders of $150 or more qualify automatically for free tracked express dispatch. Orders under $150 carry a flat $15 shipping rate.
              </p>
            </div>
            <ul className="space-y-2.5 text-[#66615B]">
              <li className="border-b border-[#DFDAD0] pb-2">
                <strong className="text-[#151413]">Dispatch Window:</strong> Orders confirmed before 14:00 CET depart our Zurich Atelier within 24 business hours.
              </li>
              <li className="border-b border-[#DFDAD0] pb-2">
                <strong className="text-[#151413]">Live Ledger Tracking:</strong> Every parcel generates a unique <span className="font-mono text-[#151413]">KLD-2026-XXXX</span> code for real-time tracking on <span className="font-mono text-[#151413]">/track</span>.
              </li>
              <li>
                <strong className="text-[#151413]">30-Day Archive Returns:</strong> Unworn garments with intact woven lot tags may be returned or exchanged within 30 days of delivery.
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
