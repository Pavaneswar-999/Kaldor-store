import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/kaldor'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters')
    .default('kaldor-atelier-local-dev-jwt-secret-key-2026'),
  CLIENT_URL: z.string().optional(),
  CLIENT_ORIGIN: z.string().optional(),
  ALLOW_EMBEDDED_MONGO: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const resolvedClientOrigins =
  parsed.data.CLIENT_URL || parsed.data.CLIENT_ORIGIN || 'http://localhost:5173';

export const env = {
  ...parsed.data,
  CLIENT_ORIGIN: resolvedClientOrigins,
};
