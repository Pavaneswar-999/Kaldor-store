import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { sanitizeRequest } from './middleware/sanitize.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import cartRoutes from './routes/cart.js';
import newsletterRoutes from './routes/newsletter.js';
import orderRoutes from './routes/orders.js';
import productRoutes from './routes/products.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = env.CLIENT_ORIGIN.split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        const normalizedOrigin = origin?.replace(/\/+$/, '');
        const isLocalDevOrigin =
          env.NODE_ENV !== 'production' &&
          Boolean(normalizedOrigin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(normalizedOrigin));
        if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin) || isLocalDevOrigin) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '200kb' }));
  app.use(sanitizeRequest);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts. Please wait and retry.' },
  });

  const orderLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Order rate limit reached. Please try again shortly.' },
  });

  const healthPayload = (_req: express.Request, res: express.Response) => {
    res.json({ success: true, status: 'ok', service: 'kaldor-api' });
  };

  app.get('/api/health', healthPayload);
  app.get('/api/v1/health', healthPayload);

  app.use('/api/v1/auth', authLimiter, authRoutes);
  app.use('/api/v1/products', productRoutes);
  app.use('/api/v1/cart', cartRoutes);
  app.use('/api/v1/orders', orderLimiter, orderRoutes);
  app.use('/api/v1/admin', adminRoutes);
  app.use('/api/v1/newsletter', authLimiter, newsletterRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint not found' });
  });

  app.use(errorHandler);

  return app;
}
