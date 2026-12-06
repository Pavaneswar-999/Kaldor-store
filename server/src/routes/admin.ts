import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import {
  orderStatusPatchSchema,
  productUpsertSchema,
  stockPatchSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get(
  '/analytics',
  asyncHandler(async (_req, res) => {
    const [revenueAgg, statusAgg, totalSkus, lowStockProducts, recentOrders, categoryAgg] =
      await Promise.all([
        Order.aggregate<{ _id: null; revenue: number; count: number }>([
          { $match: { status: { $ne: 'cancelled' } } },
          { $group: { _id: null, revenue: { $sum: '$total' }, count: { $sum: 1 } } },
        ]),
        Order.aggregate<{ _id: string; count: number }>([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Product.countDocuments(),
        Product.find({
          $or: [{ totalStock: { $lte: 6 } }, { 'sizes.stock': { $lte: 3 } }],
        })
          .select('title slug sku category price totalStock sizes images')
          .sort({ totalStock: 1 })
          .limit(8)
          .lean(),
        Order.find().sort({ createdAt: -1 }).limit(8).lean(),
        Product.aggregate<{ _id: string; skus: number; units: number }>([
          {
            $group: {
              _id: '$category',
              skus: { $sum: 1 },
              units: { $sum: '$totalStock' },
            },
          },
        ]),
      ]);

    const statusCounts: Record<string, number> = {
      placed: 0,
      confirmed: 0,
      packed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const s of statusAgg) {
      statusCounts[s._id] = s.count;
    }

    const activeOrders =
      statusCounts.placed +
      statusCounts.confirmed +
      statusCounts.packed +
      statusCounts.shipped;

    res.json({
      success: true,
      analytics: {
        totalRevenue: revenueAgg[0]?.revenue ?? 0,
        totalOrders: revenueAgg[0]?.count ?? 0,
        activeOrders,
        totalSkus,
        lowStockCount: lowStockProducts.length,
        statusCounts,
        categoryBreakdown: categoryAgg,
        lowStockProducts,
        recentOrders,
      },
    });
  })
);

router.get(
  '/products',
  asyncHandler(async (_req, res) => {
    const products = await Product.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, products });
  })
);

router.post(
  '/products',
  asyncHandler(async (req, res) => {
    const data = productUpsertSchema.parse(req.body);
    const totalStock = data.sizes.reduce((sum, s) => sum + s.stock, 0);
    const product = await Product.create({
      ...data,
      totalStock,
    });
    res.status(201).json({ success: true, product });
  })
);

router.put(
  '/products/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, 'Invalid product identifier.');
    }
    const data = productUpsertSchema.parse(req.body);
    const totalStock = data.sizes.reduce((sum, s) => sum + s.stock, 0);

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { ...data, totalStock },
      { new: true, runValidators: true }
    ).lean();

    if (!product) {
      throw new AppError(404, 'Product not found.');
    }

    res.json({ success: true, product });
  })
);

router.patch(
  '/products/:id/stock',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, 'Invalid product identifier.');
    }
    const data = stockPatchSchema.parse(req.body);
    const totalStock = data.sizes.reduce((sum, s) => sum + s.stock, 0);

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { sizes: data.sizes, totalStock },
      { new: true, runValidators: true }
    ).lean();

    if (!product) {
      throw new AppError(404, 'Product not found.');
    }

    res.json({ success: true, product });
  })
);

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, 'Invalid product identifier.');
    }
    const deleted = await Product.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError(404, 'Product not found.');
    }
    res.json({ success: true, deletedId: req.params.id });
  })
);

router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : undefined;

    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: rx },
        { 'customer.name': rx },
        { 'customer.email': rx },
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, orders });
  })
);

router.patch(
  '/orders/:id/status',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError(400, 'Invalid order identifier.');
    }
    const data = orderStatusPatchSchema.parse(req.body);

    const order = await Order.findById(req.params.id);
    if (!order) {
      throw new AppError(404, 'Order not found.');
    }

    order.status = data.status;
    order.trackingHistory.push({
      status: data.status,
      note: data.note,
      location: data.location,
      timestamp: new Date(),
    });
    await order.save();

    res.json({ success: true, order });
  })
);

export default router;
