import * as bcrypt from 'bcrypt';
import { ADMIN, startApp, TestApp } from './helpers';

describe('The single admin account', () => {
  let t: TestApp;
  const EXISTING = { email: 'first@test.local', password: 'first-password-1' };
  beforeAll(
    async () =>
      (t = await startApp(
        {
          users: [
            {
              name: 'First',
              email: EXISTING.email,
              password: bcrypt.hashSync(EXISTING.password, 4),
            },
          ],
        },
        { signIn: false },
      )),
  );
  afterAll(() => t.close());

  it('is not duplicated when ADMIN_EMAIL names a different address', async () => {
    expect(await t.db().collection('users').countDocuments()).toBe(1);
    await t.http().post('/auth/login').send(ADMIN).expect(401);
    await t.http().post('/auth/login').send(EXISTING).expect(200);
  });
});
