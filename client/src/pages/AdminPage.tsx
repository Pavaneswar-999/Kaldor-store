import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  BarChart3,
  Edit3,
  Package,
  Plus,
  Search,
  ShieldAlert,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { KaldorLogo } from '@/components/KaldorLogo';
import { api } from '@/lib/api';
import { cn, formatUsd } from '@/lib/utils';
import { useStore } from '@/stores/useStore';
import type { Order, OrderStatus, Product, ProductCategory } from '@/types';

type AdminTab = 'overview' | 'products' | 'orders';

const STATUS_OPTIONS: OrderStatus[] = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

const LOCAL_IMAGE_CHOICES = [
  '/images/p01-cedar.webp',
  '/images/p02-oat.webp',
  '/images/p03-chalk.webp',
  '/images/p04-obsidian.webp',
  '/images/p05-oatmeal.webp',
  '/images/p06-camel.webp',
  '/images/p07-chalk.webp',
  '/images/p08-ivory.webp',
  '/images/p09-taupe.webp',
  '/images/p10-obsidian.webp',
  '/images/p11-slate.webp',
  '/images/p12-cedar.webp',
  '/images/p13-camel.webp',
  '/images/p14-slate.webp',
  '/images/p15-obsidian.webp',
  '/images/p16-moss.webp',
  '/images/p17-oatmeal.webp',
  '/images/p18-oat.webp',
];

function createBlankProduct(): Omit<Product, '_id' | 'totalStock' | 'createdAt'> {
  return {
    title: '',
    slug: '',
    sku: `KLD-NEW-${Math.floor(10 + Math.random() * 89)}`,
    category: 'hoodies',
    subtitle: '520 GSM brushed loopback cotton · Boxy cut',
    description:
      'Constructed in KALDOR Atelier from heavyweight cold-weather fabric with reinforced structural seams.',
    fabricSpec: {
      gsm: '520 GSM',
      material: '100% Organic Loopback Cotton',
      thermalRating: '-10°C to 8°C',
      fit: 'Boxy architectural cut',
      care: 'Cold gentle wash, dry flat',
    },
    price: 120,
    images: [
      { url: '/images/p01-cedar.webp', alt: 'KALDOR studio garment view', isPrimary: true },
    ],
    colors: [{ name: 'Cedar', hex: '#9E5A38', image: '/images/p01-cedar.webp' }],
    sizes: [
      { label: 'S', stock: 8 },
      { label: 'M', stock: 12 },
      { label: 'L', stock: 10 },
      { label: 'XL', stock: 6 },
    ],
    featured: false,
    isNewArrival: true,
    lookbookIndex: null,
    tags: ['aw26', 'atelier'],
  };
}

export default function AdminPage() {
  const queryClient = useQueryClient();
  const user = useStore((s) => s.user);
  const authReady = useStore((s) => s.authReady);
  const pushToast = useStore((s) => s.pushToast);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [prodQuery, setProdQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderQuery, setOrderQuery] = useState('');

  // Slide-over Product Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState(createBlankProduct);
  const [savingProduct, setSavingProduct] = useState(false);

  // Order Fulfillment Drawer state
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('shipped');
  const [statusNote, setStatusNote] = useState('Dispatched via Alpine Priority Carrier.');
  const [statusLocation, setStatusLocation] = useState('Zurich Atelier Hub');
  const [updatingOrder, setUpdatingOrder] = useState(false);

  useEffect(() => {
    document.title = 'Admin Studio — KALDOR';
  }, []);

  const isAdmin = user?.role === 'admin';

  const { data: analyticsData, isLoading: loadingAnalytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => api.getAdminAnalytics(),
    enabled: isAdmin,
  });

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => api.getAdminProducts(),
    enabled: isAdmin,
  });

  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ['admin-orders', orderStatusFilter, orderQuery],
    queryFn: () =>
      api.getAdminOrders({
        status: orderStatusFilter,
        q: orderQuery || undefined,
      }),
    enabled: isAdmin,
  });

  const filteredProducts = useMemo(() => {
    const list = productsData?.products ?? [];
    const q = prodQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [productsData, prodQuery]);

  if (!authReady) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center font-mono text-xs uppercase">
        Verifying Atelier Admin Credentials...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-8">
          <ShieldAlert className="mx-auto h-8 w-8 text-[#9E5A38]" aria-hidden="true" />
          <h1 className="font-display-wide mt-4 text-2xl font-bold uppercase">
            Admin Studio Access Required
          </h1>
          <p className="mt-2 text-sm text-[#66615B]">
            Sign in with an administrator account (use the &ldquo;Fill Demo Admin&rdquo; shortcut on Login) to manage inventory and order tracking.
          </p>
          <Link
            to="/login"
            className="ticket-notched mt-6 inline-flex min-h-[46px] items-center bg-[#151413] px-6 py-3 font-mono text-xs tracking-[0.14em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38]"
          >
            Sign In as Demo Admin
          </Link>
        </div>
      </div>
    );
  }

  const openCreateEditor = () => {
    setEditingId(null);
    setFormState(createBlankProduct());
    setEditorOpen(true);
  };

  const openEditEditor = (product: Product) => {
    setEditingId(product._id);
    setFormState({
      title: product.title,
      slug: product.slug,
      sku: product.sku,
      category: product.category,
      subtitle: product.subtitle,
      description: product.description,
      fabricSpec: { ...product.fabricSpec },
      price: product.price,
      images: product.images.length > 0 ? product.images : createBlankProduct().images,
      colors: product.colors.length > 0 ? product.colors : createBlankProduct().colors,
      sizes: product.sizes,
      featured: product.featured,
      isNewArrival: product.isNewArrival,
      lookbookIndex: product.lookbookIndex,
      tags: product.tags,
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const slugVal =
        formState.slug.trim() ||
        formState.title
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      const payload = {
        ...formState,
        slug: slugVal,
        price: Math.round(Number(formState.price)),
      };

      if (editingId) {
        await api.updateAdminProduct(editingId, payload);
        pushToast({ title: 'Garment updated', detail: payload.title, tone: 'cedar' });
      } else {
        await api.createAdminProduct(payload);
        pushToast({ title: 'Garment created', detail: payload.title, tone: 'cedar' });
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-analytics'] }),
        queryClient.invalidateQueries({ queryKey: ['featured-products'] }),
        queryClient.invalidateQueries({ queryKey: ['lookbooks'] }),
      ]);
      setEditorOpen(false);
    } catch (err) {
      pushToast({
        title: 'Save failed',
        detail: err instanceof Error ? err.message : 'Check product fields',
        tone: 'error',
      });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await api.deleteAdminProduct(product._id);
      pushToast({ title: 'Garment deleted', detail: product.title });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-analytics'] }),
      ]);
    } catch (err) {
      pushToast({
        title: 'Delete failed',
        detail: err instanceof Error ? err.message : 'Error',
        tone: 'error',
      });
    }
  };

  const handleQuickRestock = async (product: Product) => {
    const bumped = product.sizes.map((s) => ({
      label: s.label,
      stock: s.stock + 10,
    }));
    try {
      await api.patchAdminStock(product._id, bumped);
      pushToast({ title: 'Restocked +10 per size', detail: product.title, tone: 'cedar' });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-analytics'] }),
      ]);
    } catch (err) {
      pushToast({
        title: 'Restock failed',
        detail: err instanceof Error ? err.message : 'Error',
        tone: 'error',
      });
    }
  };

  const handleUpdateOrderStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder?._id) return;
    setUpdatingOrder(true);
    try {
      const res = await api.updateAdminOrderStatus(selectedOrder._id, {
        status: nextStatus,
        note: statusNote.trim(),
        location: statusLocation.trim(),
      });
      setSelectedOrder(res.order);
      pushToast({
        title: `Order ${res.order.orderNumber} → ${nextStatus.toUpperCase()}`,
        detail: 'Live tracking timeline updated',
        tone: 'cedar',
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-orders'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-analytics'] }),
      ]);
    } catch (err) {
      pushToast({
        title: 'Order update failed',
        detail: err instanceof Error ? err.message : 'Error',
        tone: 'error',
      });
    } finally {
      setUpdatingOrder(false);
    }
  };

  const analytics = analyticsData?.analytics;

  return (
    <div className="min-h-[calc(100dvh-60px)] bg-[#F9F8F5] text-[#151413]">
      <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row">
        {/* Admin Obsidian Rail (#111110) */}
        <aside className="w-full shrink-0 border-b border-[#2A2826] bg-[#111110] p-5 text-[#F7F5F0] md:min-h-[calc(100dvh-60px)] md:w-60 md:border-r md:border-b-0">
          <div className="flex items-center justify-between md:block">
            <div>
              <KaldorLogo variant="mark" tone="light" size="sm" />
              <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-[#9E5A38] uppercase">
                ADMIN STUDIO
              </p>
            </div>
            <span className="font-mono text-[10px] text-[#9E978E] md:hidden">
              {user.email}
            </span>
          </div>

          <nav aria-label="Admin navigation" className="mt-5 flex flex-wrap gap-2 md:mt-8 md:flex-col md:flex-nowrap md:gap-1">
            {[
              { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
              { id: 'products' as const, label: 'Products & Stock', icon: Package },
              { id: 'orders' as const, label: 'Orders & Fulfillment', icon: ShoppingCart },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    'flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2.5 border px-3 text-left font-mono text-[11px] tracking-[0.11em] uppercase transition-colors',
                    active
                      ? 'border-[#9E5A38] bg-[#1D1B1A] text-[#F7F5F0]'
                      : 'border-transparent text-[#C6C0B6] hover:bg-[#1D1B1A] hover:text-[#F7F5F0]'
                  )}
                >
                  <Icon className="h-4 w-4 text-[#9E5A38]" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 hidden border-t border-[#2A2826] pt-4 md:block">
            <p className="font-mono text-[10px] text-[#9E978E] uppercase">Signed in as</p>
            <p className="mt-1 truncate font-mono text-xs text-[#F7F5F0]">{user.email}</p>
          </div>
        </aside>

        {/* Main Workspace (#F9F8F5) */}
        <div className="min-w-0 flex-1 p-5 md:p-8">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDAD0] pb-5">
                <div>
                  <h1 className="font-display-wide text-2xl font-bold uppercase sm:text-3xl">
                    Atelier Operations Overview
                  </h1>
                  <p className="mt-1 text-sm text-[#66615B]">
                    Real-time revenue, fulfillment pipeline, and variant inventory health.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateEditor}
                  className="ticket-notched inline-flex min-h-[42px] cursor-pointer items-center gap-2 bg-[#151413] px-4 font-mono text-xs tracking-[0.12em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New Garment
                </button>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Total Revenue',
                    value: loadingAnalytics ? '—' : formatUsd(analytics?.totalRevenue ?? 0),
                    sub: `${analytics?.totalOrders ?? 0} confirmed orders`,
                  },
                  {
                    label: 'Active Orders',
                    value: loadingAnalytics ? '—' : String(analytics?.activeOrders ?? 0),
                    sub: 'In dispatch pipeline',
                  },
                  {
                    label: 'Catalog SKUs',
                    value: loadingAnalytics ? '—' : String(analytics?.totalSkus ?? 0),
                    sub: 'Across 5 divisions',
                  },
                  {
                    label: 'Low Stock Alerts',
                    value: loadingAnalytics ? '—' : String(analytics?.lowStockCount ?? 0),
                    sub: 'Variants <= 3 units',
                    alert: (analytics?.lowStockCount ?? 0) > 0,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="border border-[#DFDAD0] bg-[#FFFFFF] p-5"
                  >
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[#66615B] uppercase">
                      {kpi.label}
                    </p>
                    <p
                      className={cn(
                        'mt-2 font-mono text-3xl font-bold tabular-nums',
                        kpi.alert ? 'text-[#9E5A38]' : 'text-[#151413]'
                      )}
                    >
                      {kpi.value}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#66615B]">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* Recent Orders + Low Stock Quick Restock */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-5 xl:col-span-7">
                  <div className="flex items-center justify-between border-b border-[#DFDAD0] pb-3">
                    <h2 className="font-mono text-xs font-semibold tracking-[0.14em] uppercase">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="cursor-pointer font-mono text-[11px] text-[#9E5A38] uppercase hover:underline"
                    >
                      Manage All
                    </button>
                  </div>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-[#DFDAD0] text-[#66615B]">
                          <th className="py-2.5 pr-3 uppercase">Order</th>
                          <th className="py-2.5 pr-3 uppercase">Client</th>
                          <th className="py-2.5 pr-3 uppercase">Status</th>
                          <th className="py-2.5 text-right uppercase">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFDAD0]">
                        {(analytics?.recentOrders ?? []).map((ord) => (
                          <tr key={ord.orderNumber}>
                            <td className="py-3 pr-3 font-semibold">{ord.orderNumber}</td>
                            <td className="py-3 pr-3 font-sans text-sm">
                              {ord.customer?.name ?? 'Guest'}
                            </td>
                            <td className="py-3 pr-3">
                              <span className="border border-[#DFDAD0] bg-[#F7F5F0] px-2 py-0.5 text-[10px] uppercase">
                                {ord.status}
                              </span>
                            </td>
                            <td className="py-3 text-right font-semibold">
                              {formatUsd(ord.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-5 xl:col-span-5">
                  <div className="flex items-center gap-2 border-b border-[#DFDAD0] pb-3">
                    <AlertTriangle className="h-4 w-4 text-[#9E5A38]" aria-hidden="true" />
                    <h2 className="font-mono text-xs font-semibold tracking-[0.14em] uppercase">
                      Low Stock Quick Restock
                    </h2>
                  </div>
                  <ul className="mt-3 divide-y divide-[#DFDAD0]">
                    {(analytics?.lowStockProducts ?? []).map((p) => (
                      <li
                        key={p._id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{p.title}</p>
                          <p className="font-mono text-[11px] text-[#9E5A38] tabular-nums">
                            Total Stock: {p.totalStock}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleQuickRestock(p)}
                          className="min-h-[34px] shrink-0 cursor-pointer border border-[#151413] bg-[#F7F5F0] px-3 font-mono text-[10px] font-semibold uppercase hover:bg-[#151413] hover:text-[#F7F5F0]"
                        >
                          +10 Units
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFDAD0] pb-5">
                <div>
                  <h1 className="font-display-wide text-2xl font-bold uppercase sm:text-3xl">
                    Products &amp; Inventory
                  </h1>
                  <p className="mt-1 text-sm text-[#66615B]">
                    Create, edit, restock, or remove garments synced live with `/shop`.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateEditor}
                  className="ticket-notched inline-flex min-h-[44px] cursor-pointer items-center gap-2 bg-[#151413] px-5 font-mono text-xs tracking-[0.12em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Garment
                </button>
              </div>

              <div className="flex min-h-[44px] max-w-md items-center gap-2 border border-[#DFDAD0] bg-[#FFFFFF] px-3.5">
                <Search className="h-4 w-4 text-[#66615B]" aria-hidden="true" />
                <input
                  type="search"
                  value={prodQuery}
                  onChange={(e) => setProdQuery(e.target.value)}
                  placeholder="Filter by title, SKU, or category..."
                  aria-label="Filter admin products"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>

              <div className="overflow-x-auto border border-[#DFDAD0] bg-[#FFFFFF]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DFDAD0] bg-[#EFECE5] font-mono text-[11px] uppercase">
                      <th className="px-4 py-3">Garment</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Total Stock</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDAD0]">
                    {loadingProducts ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center font-mono text-xs">
                          Loading catalog...
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => (
                        <tr key={p._id} className="hover:bg-[#F9F8F5]">
                          <td className="px-4 py-3 font-semibold">{p.title}</td>
                          <td className="px-4 py-3 font-mono text-xs text-[#66615B]">
                            {p.sku}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs uppercase">
                            {p.category}
                          </td>
                          <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                            {formatUsd(p.price)}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums">
                            <span
                              className={cn(
                                p.totalStock <= 6 ? 'font-bold text-[#9E5A38]' : 'text-[#253831]'
                              )}
                            >
                              {p.totalStock}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Edit ${p.title}`}
                                onClick={() => openEditEditor(p)}
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF] hover:border-[#151413]"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${p.title}`}
                                onClick={() => void handleDeleteProduct(p)}
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF] text-[#66615B] hover:border-[#9E5A38] hover:text-[#9E5A38]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-6">
              <div className="border-b border-[#DFDAD0] pb-5">
                <h1 className="font-display-wide text-2xl font-bold uppercase sm:text-3xl">
                  Orders &amp; Fulfillment
                </h1>
                <p className="mt-1 text-sm text-[#66615B]">
                  Select any order to advance fulfillment stage and append a live tracking event.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['all', ...STATUS_OPTIONS] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={cn(
                        'min-h-[36px] cursor-pointer border px-3 font-mono text-[10px] uppercase',
                        orderStatusFilter === st
                          ? 'border-[#151413] bg-[#151413] text-[#F7F5F0]'
                          : 'border-[#DFDAD0] bg-[#FFFFFF] hover:border-[#151413]'
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Search order # or client..."
                  aria-label="Search orders"
                  className="min-h-[40px] border border-[#DFDAD0] bg-[#FFFFFF] px-3.5 text-sm sm:w-64"
                />
              </div>

              <div className="overflow-x-auto border border-[#DFDAD0] bg-[#FFFFFF]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DFDAD0] bg-[#EFECE5] font-mono text-[11px] uppercase">
                      <th className="px-4 py-3">Order #</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Items</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DFDAD0]">
                    {loadingOrders ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center font-mono text-xs">
                          Loading orders...
                        </td>
                      </tr>
                    ) : (
                      (ordersData?.orders ?? []).map((ord) => (
                        <tr key={ord.orderNumber} className="hover:bg-[#F9F8F5]">
                          <td className="px-4 py-3 font-mono font-bold tabular-nums">
                            {ord.orderNumber}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium">{ord.customer?.name}</p>
                            <p className="font-mono text-[11px] text-[#66615B]">
                              {ord.customer?.email}
                            </p>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs tabular-nums">
                            {ord.items.reduce((s, i) => s + i.quantity, 0)} pc(s)
                          </td>
                          <td className="px-4 py-3 font-mono font-bold tabular-nums">
                            {formatUsd(ord.total)}
                          </td>
                          <td className="px-4 py-3">
                            <span className="border border-[#DFDAD0] bg-[#F7F5F0] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase">
                              {ord.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrder(ord);
                                setNextStatus(ord.status);
                              }}
                              className="min-h-[34px] cursor-pointer border border-[#151413] bg-[#FFFFFF] px-3 font-mono text-[10px] font-semibold uppercase hover:bg-[#151413] hover:text-[#F7F5F0]"
                            >
                              Update Status
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Slide-Over Product Editor Drawer */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-[#151413]/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit Garment' : 'Create Garment'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#DFDAD0] bg-[#F7F5F0] p-6">
            <div className="flex items-center justify-between border-b border-[#DFDAD0] pb-4">
              <h2 className="font-display-wide text-xl font-bold uppercase">
                {editingId ? 'Edit Garment' : 'Create New Garment'}
              </h2>
              <button
                type="button"
                aria-label="Close product editor"
                onClick={() => setEditorOpen(false)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) =>
                      setFormState((f) => ({ ...f, title: e.target.value }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    SKU
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.sku}
                    onChange={(e) =>
                      setFormState((f) => ({ ...f, sku: e.target.value.toUpperCase() }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    Whole-Dollar USD Price
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    required
                    value={formState.price}
                    onChange={(e) =>
                      setFormState((f) => ({ ...f, price: Number(e.target.value) }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    Category
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((f) => ({
                        ...f,
                        category: e.target.value as ProductCategory,
                      }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-xs uppercase"
                  >
                    <option value="hoodies">Hoodies</option>
                    <option value="sweaters">Sweaters</option>
                    <option value="headwear">Headwear</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    Studio Image Asset
                  </label>
                  <select
                    value={formState.images[0]?.url}
                    onChange={(e) =>
                      setFormState((f) => ({
                        ...f,
                        images: [
                          {
                            url: e.target.value,
                            alt: f.title || 'KALDOR Garment',
                            isPrimary: true,
                          },
                        ],
                      }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-xs"
                  >
                    {LOCAL_IMAGE_CHOICES.map((img) => (
                      <option key={img} value={img}>
                        {img}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    GSM Weight
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.fabricSpec.gsm}
                    onChange={(e) =>
                      setFormState((f) => ({
                        ...f,
                        fabricSpec: { ...f.fabricSpec, gsm: e.target.value },
                      }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    Thermal Rating
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.fabricSpec.thermalRating}
                    onChange={(e) =>
                      setFormState((f) => ({
                        ...f,
                        fabricSpec: { ...f.fabricSpec, thermalRating: e.target.value },
                      }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    Material Composition
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.fabricSpec.material}
                    onChange={(e) =>
                      setFormState((f) => ({
                        ...f,
                        fabricSpec: { ...f.fabricSpec, material: e.target.value },
                      }))
                    }
                    className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                    Editorial Description (Max 2 crisp sentences)
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formState.description}
                    onChange={(e) =>
                      setFormState((f) => ({ ...f, description: e.target.value }))
                    }
                    className="mt-1 w-full border border-[#DFDAD0] bg-[#FFFFFF] p-3 text-sm"
                  />
                </div>
              </div>

              {/* Per-Size Inventory Matrix */}
              <div className="border border-[#DFDAD0] bg-[#FFFFFF] p-4">
                <p className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                  Per-Size Inventory Matrix
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {formState.sizes.map((s, idx) => (
                    <div key={s.label}>
                      <label className="block font-mono text-[10px] text-[#66615B]">
                        {s.label}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={s.stock}
                        onChange={(e) => {
                          const next = [...formState.sizes];
                          next[idx] = { ...next[idx], stock: Math.max(0, Number(e.target.value)) };
                          setFormState((f) => ({ ...f, sizes: next }));
                        }}
                        className="mt-1 min-h-[38px] w-full border border-[#DFDAD0] bg-[#F7F5F0] px-2.5 font-mono text-xs tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="ticket-notched flex min-h-[48px] w-full cursor-pointer items-center justify-center bg-[#151413] font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38] disabled:opacity-60"
              >
                {savingProduct ? 'Saving to MongoDB...' : editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Order Fulfillment Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[70] flex justify-end bg-[#151413]/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Update Order Fulfillment"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOrder(null);
          }}
        >
          <div className="h-full w-full max-w-md overflow-y-auto border-l border-[#DFDAD0] bg-[#F7F5F0] p-6">
            <div className="flex items-center justify-between border-b border-[#DFDAD0] pb-4">
              <div>
                <p className="font-mono text-[10px] text-[#9E5A38] uppercase">
                  FULFILLMENT LEDGER
                </p>
                <h2 className="font-mono text-lg font-bold tabular-nums">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close order drawer"
                onClick={() => setSelectedOrder(null)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#DFDAD0] bg-[#FFFFFF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleUpdateOrderStatus} className="mt-5 space-y-4">
              <div>
                <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                  Fulfillment Status
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                  className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 font-mono text-xs uppercase"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                  Hub / Location
                </label>
                <input
                  type="text"
                  required
                  value={statusLocation}
                  onChange={(e) => setStatusLocation(e.target.value)}
                  className="mt-1 min-h-[42px] w-full border border-[#DFDAD0] bg-[#FFFFFF] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-[#66615B] uppercase">
                  Ledger Note (Visible on /track)
                </label>
                <textarea
                  rows={3}
                  required
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="mt-1 w-full border border-[#DFDAD0] bg-[#FFFFFF] p-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={updatingOrder}
                className="ticket-notched flex min-h-[46px] w-full cursor-pointer items-center justify-center bg-[#151413] font-mono text-xs font-medium tracking-[0.14em] text-[#F7F5F0] uppercase hover:bg-[#9E5A38] disabled:opacity-60"
              >
                {updatingOrder ? 'Updating Ledger...' : 'Append Status Event'}
              </button>
            </form>

            <div className="mt-6 border-t border-[#DFDAD0] pt-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#66615B] uppercase">
                  Tracking History ({selectedOrder.trackingHistory.length})
                </span>
                <Link
                  to={`/track/${selectedOrder.orderNumber}`}
                  className="font-mono text-[10px] text-[#9E5A38] uppercase underline"
                >
                  Open Live Tracker
                </Link>
              </div>
              <ul className="mt-3 space-y-2.5 text-xs">
                {[...selectedOrder.trackingHistory].reverse().map((ev, i) => (
                  <li key={i} className="border border-[#DFDAD0] bg-[#FFFFFF] p-3">
                    <div className="flex justify-between font-mono text-[10px] uppercase">
                      <span className="font-bold">{ev.status}</span>
                      <span className="text-[#66615B]">{ev.location}</span>
                    </div>
                    <p className="mt-1 text-[#151413]">{ev.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
