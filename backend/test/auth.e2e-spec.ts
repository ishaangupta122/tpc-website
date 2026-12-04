import { ADMIN, startApp, TestApp } from './helpers';

describe('Authentication and write protection', () => {
  let t: TestApp;
  beforeAll(async () => (t = await startApp()));
  afterAll(() => t.close());

  it('creates the admin from the environment and signs them in', async () => {
    const me = await t.http().get('/auth/me').set(t.auth).expect(200);
    expect(me.body).toEqual({ name: 'Admin', email: ADMIN.email });
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await t
      .http()
      .post('/auth/login')
      .send({ ...ADMIN, password: 'nope-nope-nope' })
      .expect(401);
    const unknown = await t
      .http()
      .post('/auth/login')
      .send({ ...ADMIN, email: 'x@test.local' })
      .expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('rejects object injection and malformed login bodies', async () => {
    await t
      .http()
      .post('/auth/login')
      .send({ email: { $gt: '' }, password: { $gt: '' } })
      .expect(400);
    await t.http().post('/auth/login').send({}).expect(400);
  });

  it('lets anyone read but needs a valid token to write', async () => {
    await t.http().get('/notices').expect(200);
    await t.http().post('/committee').send({}).expect(401);
    await t
      .http()
      .delete('/committee/000000000000000000000001')
      .set('Authorization', 'Bearer not.a.token')
      .expect(401);
    await t.http().get('/auth/me').expect(401);
  });
});
