import { Heart, Menu, Search, User as UserIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useStore } from '@/stores/useStore';
import { KaldorLogo } from './KaldorLogo';

export function Header() {
  const location = useLocation();
  const cartCount = useStore((s) => s.cart.itemCount);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const setWishlistOpen = useStore((s) => s.setWishlistOpen);
  const mobileNavOpen = useStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useStore((s) => s.setMobileNavOpen);
  const user = useStore((s) => s.user);
  const guestWishlist = useStore((s) => s.guestWishlist);

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, location.search, setMobileNavOpen]);

  const savedCount = user ? user.savedItems.length : guestWishlist.length;

  const navItems = [
    { label: 'THE LINE', to: '/' },
    { label: 'SHOP', to: '/shop' },
    { label: 'HEADWEAR', to: '/shop?category=headwear' },
    { label: 'TRACK ORDER', to: '/track' },
  ];

  const isNavActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes('?')) {
      return `${location.pathname}${location.search}` === to;
    }
    return location.pathname === to && !location.search.includes('category=headwear');
  };

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full border-b border-[#2A2826] transition-colors duration-300',
          scrolled ? 'bg-[#151413]/92 backdrop-blur-md' : 'bg-[#151413]'
        )}
      >
        <div className="relative flex h-16 w-full items-center justify-between gap-4 px-4 md:px-10 lg:px-14">
          {/* Left: Mobile Menu + Logo flush to left perimeter */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#F7F5F0] md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Link to="/" aria-label="KALDOR Atelier Home" className="shrink-0 py-1">
              <KaldorLogo variant="wordmark" tone="light" size="sm" />
            </Link>
          </div>

          {/* Center: Desktop Navigation locked in true viewport center */}
          <nav
            aria-label="Primary navigation"
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 md:flex lg:gap-7"
          >
            {navItems.map((item) => {
              const active = isNavActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'relative shrink-0 whitespace-nowrap py-1 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors duration-200',
                    active ? 'text-[#F7F5F0]' : 'text-[#C6C0B6] hover:text-[#F7F5F0]'
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 -bottom-[2px] left-0 h-px bg-[#9E5A38]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: SEARCH (Ctrl+K), ACCOUNT, WISHLIST, Ticket-Notched BAG [n] flush right */}
          <div className="flex shrink-0 items-center gap-1.5 lg:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search garments (Ctrl+K)"
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-2 font-mono text-[11px] tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:text-[#DFDAD0]"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">SEARCH (Ctrl+K)</span>
              <span className="hidden lg:inline xl:hidden">SEARCH</span>
            </button>

            <NavLink
              to={user?.role === 'admin' ? '/admin' : '/login'}
              aria-label={user ? `Account (${user.name})` : 'Account sign in'}
              className="hidden h-10 shrink-0 items-center gap-1.5 whitespace-nowrap px-2 font-mono text-[11px] tracking-[0.14em] text-[#F7F5F0] uppercase transition-colors hover:text-[#DFDAD0] sm:inline-flex"
            >
              <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">
                {user?.role === 'admin' ? 'ADMIN' : 'ACCOUNT'}
              </span>
            </NavLink>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Saved garments (${savedCount})`}
              className="relative inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-[#F7F5F0] transition-colors hover:text-[#DFDAD0]"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              {savedCount > 0 && (
                <span className="absolute top-1.5 right-1 font-mono text-[9px] font-bold text-[#9E5A38] tabular-nums">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="ticket-notched inline-flex min-h-[36px] shrink-0 cursor-pointer items-center whitespace-nowrap bg-[#9E5A38] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#FFFFFF] uppercase tabular-nums transition-colors duration-200 hover:bg-[#B26741]"
            >
              BAG [{cartCount}]
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-[65] flex bg-[#151413]/70 backdrop-blur-xs md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <div className="flex h-full w-72 flex-col justify-between border-r border-[#2A2826] bg-[#151413] p-6 text-[#F7F5F0]">
            <div>
              <div className="flex items-center justify-between border-b border-[#2A2826] pb-4">
                <KaldorLogo variant="wordmark" tone="light" size="sm" />
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#F7F5F0]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex min-h-[44px] items-center border-b border-[#2A2826] font-mono text-xs tracking-[0.16em] text-[#F7F5F0] uppercase"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to={user?.role === 'admin' ? '/admin' : '/login'}
                  className="flex min-h-[44px] items-center border-b border-[#2A2826] font-mono text-xs tracking-[0.16em] text-[#F7F5F0] uppercase"
                >
                  {user?.role === 'admin' ? 'ADMIN STUDIO' : 'ACCOUNT / SIGN IN'}
                </Link>
              </nav>
            </div>

            <div className="border-t border-[#2A2826] pt-4 font-mono text-[10px] tracking-[0.14em] text-[#C6C0B6] uppercase">
              FREE SHIPPING OVER $150 · CODE WINTER10
            </div>
          </div>
        </div>
      )}
    </>
  );
}
