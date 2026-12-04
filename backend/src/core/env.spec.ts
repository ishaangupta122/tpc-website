import { validateEnv } from './env';

const base = { JWT_SECRET: 'x'.repeat(40) };

describe('validateEnv', () => {
  it('refuses a remote database in tests', () => {
    expect(() =>
      validateEnv({
        ...base,
        NODE_ENV: 'test',
        MONGO_URI: 'mongodb+srv://user:pw@cluster0.example.mongodb.net/tpc',
      }),
    ).toThrow('Tests may only use a local MongoDB');
    expect(() =>
      validateEnv({
        ...base,
        NODE_ENV: 'test',
        MONGO_URI: 'mongodb://127.0.0.1:27017/tpc',
      }),
    ).not.toThrow();
  });

  it('lists every problem at once', () => {
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        JWT_SECRET: 'short',
        BASE_URL: 'api.example.com',
      }),
    ).toThrow(
      /MONGO_URI is required[\s\S]*JWT_SECRET[\s\S]*BASE_URL must start[\s\S]*CORS_ORIGINS is required/,
    );
  });
});
