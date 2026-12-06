import { z } from 'zod';

export const CATEGORY_VALUES = [
  'hoodies',
  'sweaters',
  'headwear',
  'outerwear',
  'accessories',
] as const;

export const ORDER_STATUS_VALUES = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1).max(128),
});

export const productListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.enum(CATEGORY_VALUES).optional(),
  size: z.string().trim().max(20).optional(),
  color: z.string().trim().max(40).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  inStock: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
  featured: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  sort: z.enum(['featured', 'newest', 'price_asc', 'price_desc']).default('featured'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(24),
});

export const cartAddSchema = z.object({
  productId: z.string().trim().min(12).max(48),
  size: z.string().trim().min(1).max(20),
  color: z.string().trim().min(1).max(40),
  quantity: z.number().int().min(1).max(10).default(1),
});

export const cartUpdateSchema = z.object({
  quantity: z.number().int().min(0).max(20),
});

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().toLowerCase(),
    phone: z.string().trim().min(7).max(32),
  }),
  shippingAddress: z.object({
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    postalCode: z.string().trim().min(3).max(24),
    country: z.string().trim().min(2).max(80).default('United States'),
  }),
  paymentMethod: z.enum(['card_demo', 'cod', 'upi_demo']),
  promoCode: z.string().trim().max(32).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(12).max(48),
        size: z.string().trim().min(1).max(20),
        color: z.string().trim().min(1).max(40),
        quantity: z.number().int().min(1).max(10),
      })
    )
    .optional(),
});

export const productUpsertSchema = z.object({
  title: z.string().trim().min(2).max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  sku: z.string().trim().min(2).max(40).toUpperCase(),
  category: z.enum(CATEGORY_VALUES),
  subtitle: z.string().trim().min(2).max(160),
  description: z.string().trim().min(10).max(500),
  fabricSpec: z.object({
    gsm: z.string().trim().min(1).max(60),
    material: z.string().trim().min(2).max(120),
    thermalRating: z.string().trim().min(2).max(60),
    fit: z.string().trim().min(2).max(80),
    care: z.string().trim().min(2).max(160),
  }),
  price: z.number().int().min(1).max(5000),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        alt: z.string().trim().min(2).max(200),
        isPrimary: z.boolean().default(false),
      })
    )
    .min(1),
  colors: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        image: z.string().trim().min(1).optional(),
      })
    )
    .min(1),
  sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(20),
        stock: z.number().int().min(0).max(10000),
      })
    )
    .min(1),
  featured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  lookbookIndex: z.number().int().min(0).max(4).nullable().default(null),
  tags: z.array(z.string().trim().min(1).max(40)).default([]),
});

export const stockPatchSchema = z.object({
  sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(20),
        stock: z.number().int().min(0).max(10000),
      })
    )
    .min(1),
});

export const orderStatusPatchSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES),
  note: z.string().trim().min(2).max(240),
  location: z.string().trim().min(2).max(120),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});
