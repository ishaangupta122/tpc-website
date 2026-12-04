import { Logger } from '@nestjs/common';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import mongoose from 'mongoose';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { useUploadRoot } from '../core/env';
import { buildMockData } from './mock-data';

export const MOCK_ADMIN = {
  email: 'admin@tpc.ac.in',
  password: 'mock-admin-123',
};

export const startMockMode = async () => {
  const logger = new Logger('MockMode');
  logger.log('Starting an in-memory database with sample data...');

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const server = await MongoMemoryServer.create({
    binary: { version: '8.0.12' },
  });
  const uri = server.getUri('tpc-mock');

  const { collections, files } = buildMockData();
  const now = new Date();
  const client = await mongoose.mongo.MongoClient.connect(uri);
  for (const [name, docs] of Object.entries(collections))
    await client
      .db()
      .collection(name)
      .insertMany(
        docs.map((doc) => ({ ...doc, createdAt: now, updatedAt: now })),
      );
  await client.close();

  const uploadRoot = mkdtempSync(join(tmpdir(), 'tpc-mock-uploads-'));
  for (const [path, contents] of files) {
    const target = join(uploadRoot, path.replace(/^\/uploads\//, ''));
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents);
  }
  process.on('exit', () =>
    rmSync(uploadRoot, { recursive: true, force: true }),
  );

  process.env.MONGO_URI = uri;
  useUploadRoot(uploadRoot);
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    process.env.ADMIN_EMAIL = MOCK_ADMIN.email;
    process.env.ADMIN_PASSWORD = MOCK_ADMIN.password;
  }
  logger.warn(
    `MOCK DATA: sample data in a temporary database, reset on every restart. ` +
      `Sign in as ${process.env.ADMIN_EMAIL}.`,
  );
};
