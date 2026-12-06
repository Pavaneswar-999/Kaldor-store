import bcrypt from 'bcryptjs';
import { Router } from 'express';
import mongoose from 'mongoose';
import {
  type AuthenticatedRequest,
  clearAuthCookie,
  ensureCartSession,
  requireAuth,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { loginSchema, registerSchema } from '../validators/schemas.js';

const router = Router();

async function mergeGuestCart(userId: mongoose.Types.ObjectId, sessionId?: string): Promise<void> {
  if (!sessionId) return;
  const guestCart = await Cart.findOne({ sessionId, userId: null });
  if (!guestCart || guestCart.items.length === 0) return;

  let userCart = await Cart.findOne({ userId });
  if (!userCart) {
    guestCart.userId = userId;
    guestCart.sessionId = null;
    await guestCart.save();
    return;
  }

  for (const gItem of guestCart.items) {
    const existing = userCart.items.find(
      (i) =>
        i.productId.toString() === gItem.productId.toString() &&
        i.size === gItem.size &&
        i.color === gItem.color
    );
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + gItem.quantity);
    } else {
      userCart.items.push(gItem);
    }
  }
  await userCart.save();
  await Cart.deleteOne({ _id: guestCart._id });
}

router.post(
  '/register',
  ensureCartSession,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email }).lean();
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: 'customer',
    });

    await mergeGuestCart(user._id as mongoose.Types.ObjectId, req.cartSessionId);

    const token = signAuthToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        savedItems: user.savedItems,
      },
    });
  })
);

router.post(
  '/login',
  ensureCartSession,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email }).select('+passwordHash');
    if (!user) {
      throw new AppError(401, 'Invalid email or password.');
    }

    const matches = await bcrypt.compare(data.password, user.passwordHash);
    if (!matches) {
      throw new AppError(401, 'Invalid email or password.');
    }

    await mergeGuestCart(user._id as mongoose.Types.ObjectId, req.cartSessionId);

    const token = signAuthToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });
    setAuthCookie(res, token);

    res.json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        savedItems: user.savedItems,
      },
    });
  })
);

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = await User.findById(req.user!.userId)
      .select('name email role savedItems addresses createdAt')
      .lean();
    if (!user) {
      throw new AppError(404, 'Account not found.');
    }
    res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        savedItems: user.savedItems,
        addresses: user.addresses,
      },
    });
  })
);

router.post(
  '/wishlist/:productId',
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const productId = String(req.params.productId);
    if (!mongoose.isValidObjectId(productId)) {
      throw new AppError(400, 'Invalid product identifier.');
    }

    const exists = await Product.exists({ _id: productId });
    if (!exists) {
      throw new AppError(404, 'Product not found.');
    }

    const user = await User.findById(req.user!.userId);
    if (!user) {
      throw new AppError(404, 'Account not found.');
    }

    const idx = user.savedItems.findIndex((id) => id.toString() === productId);
    let saved = false;
    if (idx >= 0) {
      user.savedItems.splice(idx, 1);
    } else {
      user.savedItems.push(new mongoose.Types.ObjectId(productId));
      saved = true;
    }
    await user.save();

    res.json({
      success: true,
      saved,
      savedItems: user.savedItems,
    });
  })
);

export default router;
