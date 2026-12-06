import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.js';

let embeddedServer: MongoMemoryServer | null = null;

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);

  const isRemoteOrProd =
    env.NODE_ENV === 'production' || env.MONGODB_URI.startsWith('mongodb+srv://');

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: isRemoteOrProd ? 10000 : 2500,
    });
    return;
  } catch (err) {
    if (!env.ALLOW_EMBEDDED_MONGO || env.NODE_ENV === 'production') {
      throw err;
    }
  }

  // Fallback for local development/QA when system mongod is not installed:
  // boots a real mongod instance on 127.0.0.1:27017 backed by server/.data/db.
  const dbPath = path.resolve(process.cwd(), '.data', 'db');
  fs.mkdirSync(dbPath, { recursive: true });

  embeddedServer = await MongoMemoryServer.create({
    instance: {
      port: 27017,
      dbName: 'kaldor',
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });

  const uri = embeddedServer.getUri('kaldor');
  await mongoose.connect(uri);
  console.log(`[db] Connected to embedded local mongod at ${uri}`);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (embeddedServer) {
    await embeddedServer.stop();
    embeddedServer = null;
  }
}
