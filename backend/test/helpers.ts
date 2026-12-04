import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import * as request from 'supertest';
import { useUploadRoot } from '../src/core/env';

export const ADMIN = {
  email: 'admin@test.local',
  password: 'test-password-123',
};
export const BASE_URL = 'http://api.test';

export const PNG = Buffer.from(
  '89504e470d0a1a0a0000000d4948445200000001000000010806000000' +
    '1f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082',
  'hex',
);
export const PDF = Buffer.from('%PDF-1.4 test');

export interface TestApp {
  app: INestApplication;
  http: () => ReturnType<typeof request>;
  auth: { Authorization: string };
  uploadRoot: string;
  db: () => mongoose.mongo.Db;
  close: () => Promise<void>;
}

export const startDatabase = async (
  seed: Record<string, Record<string, unknown>[]> = {},
) => {
  const server = await MongoMemoryServer.create({
    binary: { version: '8.0.12' },
  });
  const uri = server.getUri('tpc');
  const client = await mongoose.mongo.MongoClient.connect(uri);
  for (const [collection, docs] of Object.entries(seed))
    if (docs.length) await client.db().collection(collection).insertMany(docs);
  await client.close();
  return { server, uri };
};

export const startApp = async (
  seed: Record<string, Record<string, unknown>[]> = {},
  { signIn = true } = {},
): Promise<TestApp> => {
  const { server, uri } = await startDatabase(seed);
  const uploadRoot = mkdtempSync(join(tmpdir(), 'tpc-uploads-'));
  useUploadRoot(uploadRoot);
  Object.assign(process.env, {
    MONGO_URI: uri,
    JWT_SECRET: 'x'.repeat(48),
    JWT_EXPIRES_IN: '1h',
    BASE_URL,
    CORS_ORIGINS: 'http://site.test',
    ADMIN_NAME: 'Admin',
    ADMIN_EMAIL: ADMIN.email,
    ADMIN_PASSWORD: ADMIN.password,
  });

  if (!uri.startsWith('mongodb://127.0.0.1:'))
    throw new Error(`Refusing to test against a non-local database: ${uri}`);
  const { AppModule } = await import('../src/app.module');
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.init();

  const http = () => request(app.getHttpServer());
  const token = signIn
    ? (await http().post('/auth/login').send(ADMIN).expect(200)).body
        .accessToken
    : '';
  const client = await mongoose.mongo.MongoClient.connect(uri);

  return {
    app,
    http,
    auth: { Authorization: `Bearer ${token}` },
    uploadRoot,
    db: () => client.db(),
    close: async () => {
      await app.close();
      await client.close();
      await server.stop();
      rmSync(uploadRoot, { recursive: true, force: true });
    },
  };
};

export const filesIn = (root: string, folder: string) => {
  const dir = join(root, folder);
  return existsSync(dir) ? readdirSync(dir) : [];
};

export const settle = () => new Promise((resolve) => setTimeout(resolve, 100));
