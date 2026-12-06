import { Router } from 'express';
import mongoose from 'mongoose';
import {
  type AuthenticatedRequest,
  ensureCartSession,
  optionalAuth,
} from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Cart, type ICart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { cartAddSchema, cartUpdateSchema } from '../validators/schemas.js';

const router = Router();
const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING_COST = 15;

router.use(optionalAuth, ensureCartSession);

async function getOrCreateCart(req: AuthenticatedRequest): Promise<ICart> {
  if (req.user) {
    let cart = await Cart.findOne({ userId: req.user.userId });
    if (!cart) {
      cart = await Cart.create({
        userId: new mongoose.Types.ObjectId(req.user.userId),
        sessionId: null,
        items: [],
      });
    }
    return cart;
  }

  let cart = await Cart.findOne({ sessionId: req.cartSessionId, userId: null });
  if (!cart) {
    cart = await Cart.create({
      userId: null,
      sessionId: req.cartSessionId,
      items: [],
    });
  }
  return cart;
}

function formatCart(cart: ICart) {
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const shippingCost =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    id: cart._id.toString(),
    items: cart.items,
    subtotal,
    shippingCost,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountToFreeShipping,
    itemCount,
    updatedAt: cart.updatedAt,
  };
}

router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const cart = await getOrCreateCart(req);
    res.json({ success: true, cart: formatCart(cart) });
  })
);

router.post(
  '/items',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = cartAddSchema.parse(req.body);
    if (!mongoose.isValidObjectId(data.productId)) {
      throw new AppError(400, 'Invalid product identifier.');
    }

    const product = await Product.findById(data.productId).lean();
    if (!product) {
      throw new AppError(404, 'Product not found.');
    }

    const sizeVariant = product.sizes.find(
      (s) => s.label.toLowerCase() === data.size.toLowerCase()
    );
    if (!sizeVariant) {
      throw new AppError(400, `Size ${data.size} is not available for this garment.`);
    }

    const cart = await getOrCreateCart(req);
    const existingItem = cart.items.find(
      (item) =>
        item.productId.toString() === product._id.toString() &&
        item.size.toLowerCase() === sizeVariant.label.toLowerCase() &&
        item.color.toLowerCase() === data.color.toLowerCase()
    );

    const nextQty = (existingItem?.quantity ?? 0) + data.quantity;
    if (sizeVariant.stock < nextQty) {
      throw new AppError(
        409,
        sizeVariant.stock === 0
          ? `${product.title} (${sizeVariant.label}) is currently out of stock.`
          : `Only ${sizeVariant.stock} unit(s) available in size ${sizeVariant.label}.`
      );
    }

    const primaryImage =
      product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url ?? '';

    if (existingItem) {
      existingItem.quantity = nextQty;
      existingItem.price = product.price;
    } else {
      cart.items.push({
        productId: product._id as mongoose.Types.ObjectId,
        slug: product.slug,
        title: product.title,
        image: primaryImage,
        price: product.price,
        size: sizeVariant.label,
        color: data.color,
        quantity: data.quantity,
      });
    }

    await cart.save();
    res.status(201).json({ success: true, cart: formatCart(cart) });
  })
);

router.patch(
  '/items/:itemId',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = cartUpdateSchema.parse(req.body);
    const cart = await getOrCreateCart(req);

    const itemIndex = cart.items.findIndex((i) => i._id?.toString() === req.params.itemId);
    if (itemIndex === -1) {
      throw new AppError(404, 'Cart item not found.');
    }

    if (data.quantity === 0) {
      cart.items.splice(itemIndex, 1);
      await cart.save();
      res.json({ success: true, cart: formatCart(cart) });
      return;
    }

    const item = cart.items[itemIndex];
    const product = await Product.findById(item.productId).lean();
    if (!product) {
      throw new AppError(404, 'Product no longer exists.');
    }

    const sizeVariant = product.sizes.find(
      (s) => s.label.toLowerCase() === item.size.toLowerCase()
    );
    if (!sizeVariant || sizeVariant.stock < data.quantity) {
      throw new AppError(
        409,
        `Only ${sizeVariant?.stock ?? 0} unit(s) remaining in size ${item.size}.`
      );
    }

    item.quantity = data.quantity;
    item.price = product.price;
    await cart.save();
    res.json({ success: true, cart: formatCart(cart) });
  })
);

router.delete(
  '/items/:itemId',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const cart = await getOrCreateCart(req);
    const before = cart.items.length;
    cart.items = cart.items.filter((i) => i._id?.toString() !== req.params.itemId);
    if (cart.items.length === before) {
      throw new AppError(404, 'Cart item not found.');
    }
    await cart.save();
    res.json({ success: true, cart: formatCart(cart) });
  })
);

router.delete(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const cart = await getOrCreateCart(req);
    cart.items = [];
    await cart.save();
    res.json({ success: true, cart: formatCart(cart) });
  })
);

export default router;
