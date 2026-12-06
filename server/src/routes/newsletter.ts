import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { Newsletter } from '../models/Newsletter.js';
import { newsletterSchema } from '../validators/schemas.js';

const router = Router();

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { email } = newsletterSchema.parse(req.body);
    await Newsletter.updateOne(
      { email },
      { $setOnInsert: { email } },
      { upsert: true }
    );
    res.status(201).json({
      success: true,
      message: 'Registered for KALDOR Alpine Dispatch.',
    });
  })
);

export default router;
