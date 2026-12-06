import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { SEED_PRODUCTS } from './seedData.js';

export async function runSeed(closeAfter = true): Promise<void> {
  if (closeAfter) {
    await connectDatabase();
  }

  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
  ]);

  const [adminHash, customerHash] = await Promise.all([
    bcrypt.hash('Admin@1234', 12),
    bcrypt.hash('Customer@1234', 12),
  ]);

  const [adminUser, customerUser] = await User.create([
    {
      name: 'Henrik Kaldor',
      email: 'admin@kaldor.studio',
      passwordHash: adminHash,
      role: 'admin',
      addresses: [],
    },
    {
      name: 'Clara Lindqvist',
      email: 'demo@kaldor.studio',
      passwordHash: customerHash,
      role: 'customer',
      addresses: [
        {
          label: 'Studio Loft',
          fullName: 'Clara Lindqvist',
          line1: '418 Mercer Street, Apt 4B',
          city: 'New York',
          state: 'NY',
          postalCode: '10013',
          country: 'United States',
          phone: '+1 212 555 0148',
          isDefault: true,
        },
      ],
    },
  ]);

  const createdProducts = await Product.create(
    SEED_PRODUCTS.map((product, index) => ({
      ...product,
      _id: new mongoose.Types.ObjectId(`67a00000000000000000${String(index + 1).padStart(4, '0')}`),
    })),
  );

  const alder = createdProducts.find((p) => p.slug === 'alder-520-gsm-loopback-hoodie')!;
  const valen = createdProducts.find((p) => p.slug === 'valen-merino-ribbed-balaclava')!;
  const bergen = createdProducts.find((p) => p.slug === 'bergen-double-faced-wool-overcoat')!;
  const soren = createdProducts.find((p) => p.slug === 'soren-extra-fine-merino-rib-sweater')!;
  const alta = createdProducts.find((p) => p.slug === 'alta-oversized-boucle-wool-scarf')!;

  const now = Date.now();

  await Order.create([
    {
      orderNumber: 'KLD-2026-4821',
      userId: customerUser._id,
      customer: {
        name: 'Clara Lindqvist',
        email: 'demo@kaldor.studio',
        phone: '+1 212 555 0148',
      },
      shippingAddress: {
        line1: '418 Mercer Street, Apt 4B',
        city: 'New York',
        state: 'NY',
        postalCode: '10013',
        country: 'United States',
      },
      items: [
        {
          productId: alder._id,
          slug: alder.slug,
          title: alder.title,
          image: alder.images[0].url,
          price: alder.price,
          size: 'M',
          color: 'Cedar',
          quantity: 1,
        },
        {
          productId: valen._id,
          slug: valen.slug,
          title: valen.title,
          image: valen.images[0].url,
          price: valen.price,
          size: 'ONE SIZE',
          color: 'Taupe Stone',
          quantity: 1,
        },
      ],
      subtotal: 180,
      discount: 18,
      promoCode: 'WINTER10',
      shippingCost: 0,
      total: 162,
      paymentMethod: 'card_demo',
      paymentStatus: 'paid_demo',
      status: 'shipped',
      estimatedDelivery: new Date(now + 2 * 24 * 60 * 60 * 1000),
      trackingHistory: [
        {
          status: 'placed',
          note: 'Order received and verified in KALDOR Atelier ledger.',
          location: 'Zurich Alpine Dispatch',
          timestamp: new Date(now - 36 * 60 * 60 * 1000),
        },
        {
          status: 'confirmed',
          note: 'Garment inspection and 520 GSM lot verification completed.',
          location: 'Zurich Atelier QA',
          timestamp: new Date(now - 28 * 60 * 60 * 1000),
        },
        {
          status: 'packed',
          note: 'Sealed in archival unbleached garment parcel.',
          location: 'Zurich Atelier',
          timestamp: new Date(now - 18 * 60 * 60 * 1000),
        },
        {
          status: 'shipped',
          note: 'Dispatched via Alpine Priority Air Freight (AWB 8842-KLD).',
          location: 'Frankfurt International Hub',
          timestamp: new Date(now - 6 * 60 * 60 * 1000),
        },
      ],
    },
    {
      orderNumber: 'KLD-2026-4819',
      userId: customerUser._id,
      customer: {
        name: 'Clara Lindqvist',
        email: 'demo@kaldor.studio',
        phone: '+1 212 555 0148',
      },
      shippingAddress: {
        line1: '418 Mercer Street, Apt 4B',
        city: 'New York',
        state: 'NY',
        postalCode: '10013',
        country: 'United States',
      },
      items: [
        {
          productId: bergen._id,
          slug: bergen.slug,
          title: bergen.title,
          image: bergen.images[0].url,
          price: bergen.price,
          size: 'M',
          color: 'Warm Stone',
          quantity: 1,
        },
      ],
      subtotal: 265,
      discount: 0,
      promoCode: null,
      shippingCost: 0,
      total: 265,
      paymentMethod: 'upi_demo',
      paymentStatus: 'paid_demo',
      status: 'packed',
      estimatedDelivery: new Date(now + 3 * 24 * 60 * 60 * 1000),
      trackingHistory: [
        {
          status: 'placed',
          note: 'Order received and verified in KALDOR Atelier ledger.',
          location: 'Zurich Alpine Dispatch',
          timestamp: new Date(now - 18 * 60 * 60 * 1000),
        },
        {
          status: 'confirmed',
          note: 'Tailored wool coat steamed and pressed prior to dispatch.',
          location: 'Zurich Atelier QA',
          timestamp: new Date(now - 10 * 60 * 60 * 1000),
        },
        {
          status: 'packed',
          note: 'Packed in breathable cedar-lined garment box.',
          location: 'Zurich Atelier',
          timestamp: new Date(now - 2 * 60 * 60 * 1000),
        },
      ],
    },
    {
      orderNumber: 'KLD-2026-4790',
      userId: null,
      customer: {
        name: 'Mikkel Lindholm',
        email: 'mikkel@nordicpress.dk',
        phone: '+45 32 55 19 80',
      },
      shippingAddress: {
        line1: 'Bredgade 45, 2. th',
        city: 'Copenhagen',
        state: 'Capital Region',
        postalCode: '1260',
        country: 'Denmark',
      },
      items: [
        {
          productId: soren._id,
          slug: soren.slug,
          title: soren.title,
          image: soren.images[0].url,
          price: soren.price,
          size: 'L',
          color: 'Pine',
          quantity: 1,
        },
        {
          productId: alta._id,
          slug: alta.slug,
          title: alta.title,
          image: alta.images[0].url,
          price: alta.price,
          size: 'ONE SIZE',
          color: 'Oatmeal',
          quantity: 1,
        },
      ],
      subtotal: 210,
      discount: 0,
      promoCode: null,
      shippingCost: 0,
      total: 210,
      paymentMethod: 'cod',
      paymentStatus: 'pending_cod',
      status: 'delivered',
      estimatedDelivery: new Date(now - 2 * 24 * 60 * 60 * 1000),
      trackingHistory: [
        {
          status: 'placed',
          note: 'Order received and verified in KALDOR Atelier ledger.',
          location: 'Zurich Alpine Dispatch',
          timestamp: new Date(now - 120 * 60 * 60 * 1000),
        },
        {
          status: 'confirmed',
          note: 'Extra-fine merino batch cleared studio inspection.',
          location: 'Zurich Atelier QA',
          timestamp: new Date(now - 108 * 60 * 60 * 1000),
        },
        {
          status: 'packed',
          note: 'Sealed in archival unbleached garment parcel.',
          location: 'Zurich Atelier',
          timestamp: new Date(now - 96 * 60 * 60 * 1000),
        },
        {
          status: 'shipped',
          note: 'Dispatched via Alpine Priority Ground.',
          location: 'Hamburg Transit Hub',
          timestamp: new Date(now - 64 * 60 * 60 * 1000),
        },
        {
          status: 'delivered',
          note: 'Delivered and signed at reception.',
          location: 'Copenhagen, Denmark',
          timestamp: new Date(now - 42 * 60 * 60 * 1000),
        },
      ],
    },
  ]);

  console.log(
    `[seed] Seeded ${createdProducts.length} products, 2 users (${adminUser.email}, ${customerUser.email}), and 3 sample orders.`
  );

  if (closeAfter) {
    await disconnectDatabase();
  }
}

const isDirectExecution = process.argv[1]?.includes('seed');
if (isDirectExecution) {
  runSeed(true)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[seed error]', err);
      process.exit(1);
    });
}
