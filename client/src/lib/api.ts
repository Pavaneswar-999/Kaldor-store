import type { CartState, Order, Product, RunwayLook, User } from '@/types';

const API_ORIGIN = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
const API_BASE = API_ORIGIN ? `${API_ORIGIN}/api/v1` : '/api/v1';
const TOKEN_STORAGE_KEY = 'kaldor_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface ProductListResponse {
  success: boolean;
  items: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  facets: Record<string, number>;
}

export const api = {
  getProducts(params: Record<string, string | number | boolean | undefined>) {
    const search = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== '' && val !== false) {
        search.set(key, String(val));
      }
    }
    const qs = search.toString();
    return request<ProductListResponse>(`/products${qs ? `?${qs}` : ''}`);
  },

  getLookbooks() {
    return request<{ success: boolean; looks: RunwayLook[] }>('/products/lookbooks');
  },

  getProductBySlug(slug: string) {
    return request<{ success: boolean; product: Product; related: Product[] }>(`/products/${slug}`);
  },

  getCart() {
    return request<{ success: boolean; cart: CartState }>('/cart');
  },

  addToCart(body: { productId: string; size: string; color: string; quantity?: number }) {
    return request<{ success: boolean; cart: CartState }>('/cart/items', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  updateCartItem(itemId: string, quantity: number) {
    return request<{ success: boolean; cart: CartState }>(`/cart/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
  },

  removeCartItem(itemId: string) {
    return request<{ success: boolean; cart: CartState }>(`/cart/items/${itemId}`, {
      method: 'DELETE',
    });
  },

  clearCart() {
    return request<{ success: boolean; cart: CartState }>('/cart', {
      method: 'DELETE',
    });
  },

  register(body: { name: string; email: string; password: string }) {
    return request<{ success: boolean; token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  login(body: { email: string; password: string }) {
    return request<{ success: boolean; token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  logout() {
    return request<{ success: boolean }>('/auth/logout', { method: 'POST' });
  },

  getMe() {
    return request<{ success: boolean; user: User }>('/auth/me');
  },

  toggleWishlist(productId: string) {
    return request<{ success: boolean; saved: boolean; savedItems: string[] }>(
      `/auth/wishlist/${productId}`,
      { method: 'POST' }
    );
  },

  createOrder(body: {
    customer: { name: string; email: string; phone: string };
    shippingAddress: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    };
    paymentMethod: 'card_demo' | 'cod' | 'upi_demo';
    promoCode?: string;
  }) {
    return request<{ success: boolean; order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  getMyOrders() {
    return request<{ success: boolean; orders: Order[] }>('/orders/my');
  },

  trackOrder(orderNumber: string) {
    return request<{ success: boolean; order: Order }>(
      `/orders/track/${encodeURIComponent(orderNumber)}`
    );
  },

  subscribeNewsletter(email: string) {
    return request<{ success: boolean; message: string }>('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  // Admin Studio
  getAdminAnalytics() {
    return request<{
      success: boolean;
      analytics: {
        totalRevenue: number;
        totalOrders: number;
        activeOrders: number;
        totalSkus: number;
        lowStockCount: number;
        statusCounts: Record<string, number>;
        categoryBreakdown: Array<{ _id: string; skus: number; units: number }>;
        lowStockProducts: Product[];
        recentOrders: Order[];
      };
    }>('/admin/analytics');
  },

  getAdminProducts() {
    return request<{ success: boolean; products: Product[] }>('/admin/products');
  },

  createAdminProduct(body: Omit<Product, '_id' | 'totalStock' | 'createdAt'>) {
    return request<{ success: boolean; product: Product }>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  updateAdminProduct(id: string, body: Omit<Product, '_id' | 'totalStock' | 'createdAt'>) {
    return request<{ success: boolean; product: Product }>(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  patchAdminStock(id: string, sizes: Array<{ label: string; stock: number }>) {
    return request<{ success: boolean; product: Product }>(`/admin/products/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ sizes }),
    });
  },

  deleteAdminProduct(id: string) {
    return request<{ success: boolean; deletedId: string }>(`/admin/products/${id}`, {
      method: 'DELETE',
    });
  },

  getAdminOrders(params?: { status?: string; q?: string }) {
    const search = new URLSearchParams();
    if (params?.status) search.set('status', params.status);
    if (params?.q) search.set('q', params.q);
    const qs = search.toString();
    return request<{ success: boolean; orders: Order[] }>(`/admin/orders${qs ? `?${qs}` : ''}`);
  },

  updateAdminOrderStatus(
    id: string,
    body: { status: Order['status']; note: string; location: string }
  ) {
    return request<{ success: boolean; order: Order }>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
};
