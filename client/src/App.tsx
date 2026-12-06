import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartDrawer } from '@/components/CartDrawer';
import { FooterTakeover } from '@/components/FooterTakeover';
import { Header } from '@/components/Header';
import { InfoModals } from '@/components/InfoModals';
import { SearchCommandModal } from '@/components/SearchCommandModal';
import { ToastStack } from '@/components/ToastStack';
import { WishlistDrawer } from '@/components/WishlistDrawer';
import { useStore } from '@/stores/useStore';

gsap.registerPlugin(ScrollTrigger);

const HomePage = lazy(() => import('@/pages/HomePage'));
const ShopPage = lazy(() => import('@/pages/ShopPage'));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'));
const TrackOrderPage = lazy(() => import('@/pages/TrackOrderPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

function RouteSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 md:px-8">
      <div className="h-12 w-64 animate-pulse bg-[#EFECE5]" />
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="aspect-[4/5] animate-pulse bg-[#EFECE5]" />
        ))}
      </div>
    </div>
  );
}

function ScrollAndLenisController() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}

function AppShell() {
  const hydrateSession = useStore((s) => s.hydrateSession);
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    void hydrateSession();
  }, [hydrateSession]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F7F5F0] text-[#151413]">
      <ScrollAndLenisController />
      <Header />

      <main className="kaldor-main-curtain flex-1">
        <Suspense fallback={<RouteSkeleton />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track" element={<TrackOrderPage />} />
            <Route path="/track/:orderNumber" element={<TrackOrderPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdminRoute && <FooterTakeover />}

      <CartDrawer />
      <SearchCommandModal />
      <WishlistDrawer />
      <InfoModals />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
