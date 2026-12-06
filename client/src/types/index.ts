export type ProductCategory =
  | 'hoodies'
  | 'sweaters'
  | 'headwear'
  | 'outerwear'
  | 'accessories';

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary: boolean;
}

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface ProductSize {
  label: string;
  stock: number;
}

export interface FabricSpec {
  gsm: string;
  material: string;
  thermalRating: string;
  fit: string;
  care: string;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  sku: string;
  category: ProductCategory;
  subtitle: string;
  description: string;
  fabricSpec: FabricSpec;
  price: number;
  images: ProductImage[];
  colors: ProductColor[];
  sizes: ProductSize[];
  totalStock: number;
  featured: boolean;
  isNewArrival: boolean;
  lookbookIndex: number | null;
  tags: string[];
  createdAt?: string;
}

export interface RunwayLook {
  index: number;
  code: string;
  title: string;
  subtitle: string;
  thermalRange: string;
  heroImage: string;
  pieces: Product[];
}

export interface CartItem {
  _id?: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

export interface CartState {
  id?: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  itemCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  savedItems: string[];
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface TrackingEvent {
  status: OrderStatus;
  note: string;
  location: string;
  timestamp: string;
}

export interface Order {
  _id?: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: 'card_demo' | 'cod' | 'upi_demo';
  paymentStatus: 'paid_demo' | 'pending_cod';
  items: Array<{
    productId: string;
    slug: string;
    title: string;
    image: string;
    price: number;
    size: string;
    color: string;
    quantity: number;
  }>;
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shippingCost: number;
  total: number;
  trackingHistory: TrackingEvent[];
  estimatedDelivery: string;
  createdAt: string;
  updatedAt: string;
  destinationSummary?: string;
  customer?: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
}
