import crypto from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import {
  type AuthenticatedRequest,
  ensureCartSession,
  optionalAuth,
  requireAuth,
} from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Cart } from '../models/Cart.js';
import { Order, type OrderItem } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { createOrderSchema } from '../validators/schemas.js';

const router = Router();
const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING_COST = 15;
const PROMO_CODE = 'WINTER10';

function generateOrderNumber(): string {
  const num = crypto.randomInt(1000, 9999);
  return `KLD-2026-${num}`;
}

router.post(
  '/',
  optionalAuth,
  ensureCartSession,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = createOrderSchema.parse(req.body);

    const userCart = req.user
      ? await Cart.findOne({ userId: req.user.userId })
      : await Cart.findOne({ sessionId: req.cartSessionId, userId: null });

    const requestedItems =
      data.items && data.items.length > 0
        ? data.items
        : (userCart?.items ?? []).map((item) => ({
            productId: item.productId.toString(),
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          }));

    if (requestedItems.length === 0) {
      throw new AppError(400, 'Your bag is empty. Add at least one garment before placing an order.');
    }

    const decremented: Array<{ productId: string; size: string; quantity: number }> = [];
    const orderItems: OrderItem[] = [];

    try {
      for (const reqItem of requestedItems) {
        if (!mongoose.isValidObjectId(reqItem.productId)) {
          throw new AppError(400, 'Invalid product identifier in order.');
        }

        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: reqItem.productId,
            sizes: {
              $elemMatch: {
                label: reqItem.size,
                stock: { $gte: reqItem.quantity },
              },
            },
          },
          {
            $inc: {
              'sizes.$.stock': -reqItem.quantity,
              totalStock: -reqItem.quantity,
            },
          },
          { new: true }
        ).lean();

        if (!updatedProduct) {
          const existing = await Product.findById(reqItem.productId).select('title').lean();
          throw new AppError(
            409,
            existing
              ? `Insufficient stock for ${existing.title} in size ${reqItem.size}.`
              : 'One or more garments in your bag are no longer available.'
          );
        }

        decremented.push({
          productId: reqItem.productId,
          size: reqItem.size,
          quantity: reqItem.quantity,
        });

        const primaryImage =
          updatedProduct.images.find((i) => i.isPrimary)?.url ??
          updatedProduct.images[0]?.url ??
          '';

        orderItems.push({
          productId: updatedProduct._id as mongoose.Types.ObjectId,
          slug: updatedProduct.slug,
          title: updatedProduct.title,
          image: primaryImage,
          price: updatedProduct.price,
          size: reqItem.size,
          color: reqItem.color,
          quantity: reqItem.quantity,
        });
      }

      const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const normalizedPromo = data.promoCode?.trim().toUpperCase() || null;
      if (normalizedPromo && normalizedPromo !== PROMO_CODE) {
        throw new AppError(400, `Promo code "${normalizedPromo}" is invalid. Try WINTER10.`);
      }

      const discount = normalizedPromo === PROMO_CODE ? Math.round(subtotal * 0.1) : 0;
      const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
      const total = Math.max(0, subtotal - discount + shippingCost);

      let orderNumber = generateOrderNumber();
      while (await Order.exists({ orderNumber })) {
        orderNumber = generateOrderNumber();
      }

      const estimatedDelivery = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);

      const order = await Order.create({
        orderNumber,
        userId: req.user ? new mongoose.Types.ObjectId(req.user.userId) : null,
        customer: data.customer,
        shippingAddress: data.shippingAddress,
        items: orderItems,
        subtotal,
        shippingCost,
        discount,
        promoCode: normalizedPromo,
        total,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === 'cod' ? 'pending_cod' : 'paid_demo',
        status: 'placed',
        trackingHistory: [
          {
            status: 'placed',
            note: 'Order received and confirmed in KALDOR Atelier ledger.',
            location: 'Zurich Alpine Dispatch',
            timestamp: new Date(),
          },
        ],
        estimatedDelivery,
      });

      if (userCart) {
        userCart.items = [];
        await userCart.save();
      }

      res.status(201).json({
        success: true,
        order,
      });
    } catch (err) {
      // Compensating rollback for atomic stock consistency
      for (const dec of decremented) {
        await Product.updateOne(
          { _id: dec.productId, 'sizes.label': dec.size },
          { $inc: { 'sizes.$.stock': dec.quantity, totalStock: dec.quantity } }
        );
      }
      throw err;
    }
  })
);

router.get(
  '/my',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const orders = await Order.find({ userId: req.user!.userId })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, orders });
  })
);

router.get(
  '/track/:orderNumber',
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const code = String(req.params.orderNumber).trim().toUpperCase();
    const order = await Order.findOne({ orderNumber: code }).lean();
    if (!order) {
      throw new AppError(404, `No order found matching tracking reference ${code}.`);
    }

    const isOwnerOrAdmin =
      req.user &&
      (req.user.role === 'admin' ||
        (order.userId && order.userId.toString() === req.user.userId));

    res.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        promoCode: order.promoCode,
        shippingCost: order.shippingCost,
        total: order.total,
        trackingHistory: order.trackingHistory,
        estimatedDelivery: order.estimatedDelivery,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        destinationSummary: `${order.shippingAddress.city}, ${order.shippingAddress.state}, ${order.shippingAddress.country}`,
        ...(isOwnerOrAdmin
          ? {
              customer: order.customer,
              shippingAddress: order.shippingAddress,
            }
          : {}),
      },
    });
  })
);

export default router;
