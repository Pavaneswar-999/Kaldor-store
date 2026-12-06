import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { useStore } from '@/stores/useStore';
import { KaldorLogo } from './KaldorLogo';

gsap.registerPlugin(ScrollTrigger);

export function FooterTakeover() {
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const setInfoModal = useStore((s) => s.setInfoModal);
  const pushToast = useStore((s) => s.pushToast);

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (window.innerWidth < 768 || !wordmarkRef.current || !footerRef.current) return;

      gsap.fromTo(
        wordmarkRef.current,
        { y: 36, opacity: 0.7 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );
    },
    { scope: footerRef }
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      setErrorMsg('Enter a valid email address.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      await api.subscribeNewsletter(cleaned);
      setSubscribed(true);
      setEmail('');
      pushToast({ title: 'Dispatch subscribed', detail: 'Added to KALDOR Alpine release ledger' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Subscription failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      ref={footerRef}
      className="kaldor-footer-takeover border-t border-[#2A2826] bg-[#151413] text-[#F7F5F0]"
    >
      <div className="mx-auto flex min-h-[78dvh] max-w-[1440px] flex-col justify-between px-4 pt-12 pb-6 md:px-8 md:pt-16">
        {/* Top Row: Woven Label + Newsletter + 3 Utility Columns */}
        <div className="grid grid-cols-1 gap-10 border-b border-[#2A2826] pb-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <KaldorLogo variant="label" lotCode="LOT 04" gsmSpec="520 GSM" />
            <p className="max-w-[44ch] text-sm leading-relaxed text-[#C6C0B6]">
              Cold-weather knitwear, 520 GSM diagonal loopback fleece, and double-faced outerwear engineered for sub-zero discipline.
            </p>

            <form onSubmit={handleSubscribe} className="max-w-md space-y-2">
              <label
                htmlFor="footer-newsletter"
                className="block font-mono text-[10px] tracking-[0.16em] text-[#C6C0B6] uppercase"
              >
                Alpine Dispatch — Release Notes &amp; Restocks
              </label>
              <div className="flex border border-[#3A3734] bg-[#1E1C1A]">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="min-h-[44px] flex-1 bg-transparent px-4 text-sm text-[#F7F5F0] placeholder:text-[#9E978E] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[44px] cursor-pointer items-center gap-1.5 bg-[#9E5A38] px-5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#FFFFFF] uppercase transition-colors hover:bg-[#B26741] disabled:opacity-60"
                >
                  {subscribed ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Joined
                    </>
                  ) : (
                    <>
                      Join
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
              {errorMsg && <p className="font-mono text-[11px] text-[#E0926B]">{errorMsg}</p>}
            </form>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
                Archive
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#DFDAD0]">
                <li>
                  <Link to="/shop" className="hover:text-[#FFFFFF]">
                    All Garments
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=hoodies" className="hover:text-[#FFFFFF]">
                    520 GSM Hoodies
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=sweaters" className="hover:text-[#FFFFFF]">
                    Merino Knitwear
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=headwear" className="hover:text-[#FFFFFF]">
                    Balaclavas &amp; Caps
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=outerwear" className="hover:text-[#FFFFFF]">
                    Winter Outerwear
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
                Atelier Guides
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#DFDAD0]">
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoModal('size-guide')}
                    className="cursor-pointer text-left hover:text-[#FFFFFF]"
                  >
                    Size &amp; Fit Guide
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoModal('materials')}
                    className="cursor-pointer text-left hover:text-[#FFFFFF]"
                  >
                    Materials &amp; Care
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoModal('shipping')}
                    className="cursor-pointer text-left hover:text-[#FFFFFF]"
                  >
                    Shipping &amp; Returns
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] text-[#9E5A38] uppercase">
                Operations
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#DFDAD0]">
                <li>
                  <Link to="/track" className="hover:text-[#FFFFFF]">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#FFFFFF]">
                    Client Account
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="text-[#E0926B] hover:text-[#FFFFFF]">
                    Demo Admin Studio
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Textile-Masked Wordmark */}
        <div ref={wordmarkRef} className="overflow-hidden pt-8 pb-4">
          <p
            aria-label="KALDOR"
            className="font-display-wide select-none text-center text-[clamp(4.2rem,19vw,16.5rem)] leading-[0.82] font-black tracking-[-0.05em] uppercase"
            style={{
              backgroundImage:
                'linear-gradient(180deg, rgba(247,245,240,0.92) 0%, rgba(198,192,182,0.55) 100%), url("/images/p05-oatmeal.webp")',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            KALDOR
          </p>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-[#2A2826] pt-4 font-mono text-[10px] tracking-[0.14em] text-[#9E978E] uppercase sm:flex-row sm:items-center">
          <span>KALDOR ATELIER · AW26 ALPINE ARCHIVE</span>
          <span className="tabular-nums">FREE SHIPPING OVER $150 · CODE WINTER10</span>
        </div>
      </div>
    </footer>
  );
}
