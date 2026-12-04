import { join, resolve } from 'path';

export const validateEnv = (env: Record<string, unknown>) => {
  const errors: string[] = [];
  const text = (key: string) => String(env[key] ?? '').trim();
  const production = text('NODE_ENV') === 'production';
  const isUrl = (value: string) => /^https?:\/\/[^\s/]+/i.test(value);

  if (!text('MONGO_URI')) errors.push('MONGO_URI is required');
  if (text('MOCK_DATA') && !['true', 'false'].includes(text('MOCK_DATA')))
    errors.push('MOCK_DATA must be true or false');
  if (production && text('MOCK_DATA') === 'true')
    errors.push('MOCK_DATA cannot be used in production');
  if (
    text('NODE_ENV') === 'test' &&
    !/^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(text('MONGO_URI'))
  )
    errors.push('Tests may only use a local MongoDB (127.0.0.1 or localhost)');

  if (text('JWT_SECRET').length < 32)
    errors.push('JWT_SECRET is required and must be at least 32 characters');
  if (text('JWT_EXPIRES_IN') && !/^\d+[smhd]?$/.test(text('JWT_EXPIRES_IN')))
    errors.push('JWT_EXPIRES_IN must look like 8h, 30m or 1d');

  if (text('PORT') && !/^\d{2,5}$/.test(text('PORT')))
    errors.push('PORT must be a port number, like 3000');

  if (text('BASE_URL') && !isUrl(text('BASE_URL')))
    errors.push('BASE_URL must start with http:// or https://');
  const badOrigin = text('CORS_ORIGINS')
    .split(',')
    .map((origin) => origin.trim())
    .find((origin) => origin && !isUrl(origin));
  if (badOrigin)
    errors.push(`CORS_ORIGINS has an invalid address: "${badOrigin}"`);

  if (text('ADMIN_PASSWORD') && text('ADMIN_PASSWORD').length < 12)
    errors.push('ADMIN_PASSWORD must be at least 12 characters');
  if (text('ADMIN_PASSWORD') && !text('ADMIN_EMAIL'))
    errors.push('ADMIN_EMAIL is required when ADMIN_PASSWORD is set');

  if (production) {
    if (!text('BASE_URL')) errors.push('BASE_URL is required in production');
    if (!text('CORS_ORIGINS'))
      errors.push(
        'CORS_ORIGINS is required in production (comma-separated site and admin URLs)',
      );
  }

  if (errors.length)
    throw new Error(`Invalid environment:\n - ${errors.join('\n - ')}`);
  return env;
};

export const publicBaseUrl = () =>
  (
    process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`
  ).replace(/\/$/, '');

const DEFAULT_UPLOAD_ROOT = join(__dirname, '..', '..', 'uploads');
let uploadRootOverride: string | null = null;

export const useUploadRoot = (path: string) => {
  uploadRootOverride = resolve(path);
};

export const uploadRoot = () => uploadRootOverride ?? DEFAULT_UPLOAD_ROOT;
