import { create } from 'zustand';
import { api, getStoredToken, setStoredToken } from '@/lib/api';
import type { CartState, Product, User } from '@/types';

export type InfoModalTopic = 'size-guide' | 'materials' | 'shipping' | null;

export interface ToastItem {
  id: string;
  title: string;
  detail?: string;
  tone?: 'default' | 'cedar' | 'error';
}

interface StoreState {
  cart: CartState;
  cartOpen: boolean;
  searchOpen: boolean;
  wishlistOpen: boolean;
  mobileNavOpen: boolean;
  infoModal: InfoModalTopic;
  user: User | null;
  authReady: boolean;
  guestWishlist: string[];
  toasts: ToastItem[];
  promoCode: string;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  setInfoModal: (topic: InfoModalTopic) => void;
  setPromoCode: (code: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  hydrateSession: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addToCart: (input: {
    productId: string;
    size: string;
    color: string;
    quantity?: number;
    openDrawer?: boolean;
  }) => Promise<boolean>;
  addLookToCart: (
    items: Array<{ product: Product; size: string; color: string }>
  ) => Promise<boolean>;
  updateCartQty: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  setAuth: (token: string, user: User) => Promise<void>;
  logout: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
}

const EMPTY_CART: CartState = {
  items: [],
  subtotal: 0,
  shippingCost: 0,
  freeShippingThreshold: 150,
  amountToFreeShipping: 150,
  itemCount: 0,
};

function readGuestWishlist(): string[] {
  try {
    const raw = localStorage.getItem('kaldor_wishlist');
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export const useStore = create<StoreState>((set, get) => ({
  cart: EMPTY_CART,
  cartOpen: false,
  searchOpen: false,
  wishlistOpen: false,
  mobileNavOpen: false,
  infoModal: null,
  user: null,
  authReady: false,
  guestWishlist: readGuestWishlist(),
  toasts: [],
  promoCode: '',

  setCartOpen: (open) => set({ cartOpen: open }),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setWishlistOpen: (open) => set({ wishlistOpen: open }),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  setInfoModal: (topic) => set({ infoModal: topic }),
  setPromoCode: (code) => set({ promoCode: code.toUpperCase() }),

  pushToast: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    window.setTimeout(() => {
      get().dismissToast(id);
    }, 3600);
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  hydrateSession: async () => {
    try {
      const token = getStoredToken();
      if (token) {
        try {
          const me = await api.getMe();
          set({ user: me.user, authReady: true });
        } catch {
          setStoredToken(null);
          set({ user: null, authReady: true });
        }
      } else {
        set({ authReady: true });
      }
      const cartRes = await api.getCart();
      set({ cart: cartRes.cart });
    } catch {
      set({ authReady: true });
    }
  },

  refreshCart: async () => {
    const res = await api.getCart();
    set({ cart: res.cart });
  },

  addToCart: async ({ productId, size, color, quantity = 1, openDrawer = true }) => {
    try {
      const res = await api.addToCart({ productId, size, color, quantity });
      set({ cart: res.cart, ...(openDrawer ? { cartOpen: true } : {}) });
      get().pushToast({
        title: 'Added to bag',
        detail: `${size} · ${color}`,
      });
      return true;
    } catch (err) {
      get().pushToast({
        title: 'Unable to add garment',
        detail: err instanceof Error ? err.message : 'Stock check failed',
        tone: 'error',
      });
      return false;
    }
  },

  addLookToCart: async (entries) => {
    try {
      let latestCart = get().cart;
      for (const entry of entries) {
        const res = await api.addToCart({
          productId: entry.product._id,
          size: entry.size,
          color: entry.color,
          quantity: 1,
        });
        latestCart = res.cart;
      }
      set({ cart: latestCart, cartOpen: true, promoCode: 'WINTER10' });
      get().pushToast({
        title: 'Full look added to bag',
        detail: `${entries.length} garments · Code WINTER10 ready`,
        tone: 'cedar',
      });
      return true;
    } catch (err) {
      get().pushToast({
        title: 'Could not add full look',
        detail: err instanceof Error ? err.message : 'Check variant availability',
        tone: 'error',
      });
      return false;
    }
  },

  updateCartQty: async (itemId, quantity) => {
    try {
      const res = await api.updateCartItem(itemId, quantity);
      set({ cart: res.cart });
    } catch (err) {
      get().pushToast({
        title: 'Quantity update failed',
        detail: err instanceof Error ? err.message : 'Insufficient stock',
        tone: 'error',
      });
    }
  },

  removeCartItem: async (itemId) => {
    try {
      const res = await api.removeCartItem(itemId);
      set({ cart: res.cart });
    } catch (err) {
      get().pushToast({
        title: 'Remove failed',
        detail: err instanceof Error ? err.message : 'Try again',
        tone: 'error',
      });
    }
  },

  clearCart: async () => {
    const res = await api.clearCart();
    set({ cart: res.cart });
  },

  setAuth: async (token, user) => {
    setStoredToken(token);
    set({ user });
    await get().refreshCart();
  },

  logout: async () => {
    try {
      await api.logout();
    } finally {
      setStoredToken(null);
      set({ user: null });
      await get().refreshCart();
    }
  },

  toggleWishlist: async (productId) => {
    const currentUser = get().user;
    if (currentUser) {
      try {
        const res = await api.toggleWishlist(productId);
        set({ user: { ...currentUser, savedItems: res.savedItems } });
        get().pushToast({
          title: res.saved ? 'Saved to archive list' : 'Removed from saved list',
        });
        return;
      } catch {
        // Fallback to local if session expired
      }
    }

    const prev = get().guestWishlist;
    const exists = prev.includes(productId);
    const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    try {
      localStorage.setItem('kaldor_wishlist', JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
    set({ guestWishlist: next });
    get().pushToast({
      title: exists ? 'Removed from saved list' : 'Saved to archive list',
    });
  },

  isWishlisted: (productId) => {
    const user = get().user;
    if (user) {
      return user.savedItems.includes(productId);
    }
    return get().guestWishlist.includes(productId);
  },
}));
