import mongoose, { type Document, Schema } from 'mongoose';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  productId: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

export interface TrackingEvent {
  status: OrderStatus;
  note: string;
  location: string;
  timestamp: Date;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId: mongoose.Types.ObjectId | null;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  promoCode: string | null;
  total: number;
  paymentMethod: 'card_demo' | 'cod' | 'upi_demo';
  paymentStatus: 'paid_demo' | 'pending_cod';
  status: OrderStatus;
  trackingHistory: TrackingEvent[];
  estimatedDelivery: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    size: { type: String, required: true },
    color: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const trackingEventSchema = new Schema<TrackingEvent>(
  {
    status: {
      type: String,
      enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'],
      required: true,
    },
    note: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },
    shippingAddress: {
      line1: { type: String, required: true, trim: true },
      line2: { type: String, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true, default: 'United States' },
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shippingCost: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    promoCode: { type: String, default: null },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['card_demo', 'cod', 'upi_demo'], required: true },
    paymentStatus: { type: String, enum: ['paid_demo', 'pending_cod'], required: true },
    status: {
      type: String,
      enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
      index: true,
    },
    trackingHistory: { type: [trackingEventSchema], required: true },
    estimatedDelivery: { type: Date, required: true },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1, status: 1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
