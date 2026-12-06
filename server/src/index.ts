import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { Product } from './models/Product.js';
import { runSeed } from './seed/seed.js';

async function bootstrap() {
  await connectDatabase();

  const existingCount = await Product.countDocuments();
  if (existingCount === 0) {
    console.log('[boot] Empty database detected — running initial KALDOR catalog seed...');
    await runSeed(false);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[server] KALDOR API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}

bootstrap().catch((err) => {
  console.error('[boot error]', err);
  process.exit(1);
});
