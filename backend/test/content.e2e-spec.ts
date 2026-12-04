import {
  BASE_URL,
  filesIn,
  PDF,
  PNG,
  settle,
  startApp,
  TestApp,
} from './helpers';

const png = { filename: 'photo.png', contentType: 'image/png' };
const pdf = { filename: 'file.pdf', contentType: 'application/pdf' };

describe('Content API', () => {
  let t: TestApp;
  beforeAll(async () => (t = await startApp()));
  afterAll(() => t.close());

  describe('errors and validation', () => {
    it('answers 404 for a malformed or unknown id', async () => {
      await t.http().get('/faculty/abc').expect(404);
      const res = await t
        .http()
        .get('/faculty/000000000000000000000001')
        .expect(404);
      expect(res.body.message).toBe('Faculty not found');
    });

    it('drops fields a DTO does not declare', async () => {
      const res = await t
        .http()
        .post('/committee')
        .set(t.auth)
        .send({ name: 'A', designation: 'Member', info: 'x', isAdmin: true })
        .expect(201);
      expect(res.body.isAdmin).toBeUndefined();
    });

    it('lists every validation problem at once', async () => {
      const res = await t
        .http()
        .post('/committee')
        .set(t.auth)
        .send({ name: '' })
        .expect(400);
      expect(res.body.message).toEqual(
        expect.arrayContaining([
          'name should not be empty',
          'designation must be a string',
          'info must be a string',
        ]),
      );
    });
  });

  describe('events', () => {
    let id: string;

    it('creates an event with an image and a date', async () => {
      const res = await t
        .http()
        .post('/events')
        .set(t.auth)
        .field('title', 'Sports Day')
        .field('description', 'Annual meet')
        .field('date', '2026-03-05')
        .attach('image', PNG, png)
        .expect(201);
      id = res.body._id;
      expect(res.body).toMatchObject({
        title: 'Sports Day',
        date: '5 Mar 2026',
        dateIso: '2026-03-05',
        category: 'College',
      });
      expect(res.body.image).toMatch(
        new RegExp(`^${BASE_URL}/uploads/images/events/[0-9a-f-]{36}\\.png$`),
      );
      expect(filesIn(t.uploadRoot, 'images/events')).toHaveLength(1);
    });

    it('rejects an impossible date', async () => {
      await t
        .http()
        .post('/events')
        .set(t.auth)
        .field('title', 'x')
        .field('description', 'x')
        .field('date', '2026-02-31')
        .expect(400);
    });

    it('replaces the image and deletes the old file', async () => {
      const before = filesIn(t.uploadRoot, 'images/events');
      await t
        .http()
        .put(`/events/${id}`)
        .set(t.auth)
        .field('title', 'Sports Day 2026')
        .attach('image', PNG, png)
        .expect(200);
      await settle();
      const after = filesIn(t.uploadRoot, 'images/events');
      expect(after).toHaveLength(1);
      expect(after).not.toEqual(before);
    });

    it('puts new events on top, reorders and pages', async () => {
      const second = await t
        .http()
        .post('/events')
        .set(t.auth)
        .field('title', 'Second')
        .field('description', 'x')
        .field('date', '2026-04-01')
        .expect(201);
      let list = await t.http().get('/events').expect(200);
      expect(list.body.map((e) => e.title)).toEqual([
        'Second',
        'Sports Day 2026',
      ]);

      await t
        .http()
        .put('/events/reorder')
        .set(t.auth)
        .send({ ids: [id, second.body._id] })
        .expect(200);
      list = await t.http().get('/events').expect(200);
      expect(list.body.map((e) => e.title)).toEqual([
        'Sports Day 2026',
        'Second',
      ]);

      const page = await t.http().get('/events?page=2&limit=1').expect(200);
      expect(page.body).toMatchObject({ total: 2, page: 2, pages: 2 });
      expect(page.body.items[0].title).toBe('Second');
      await t.http().get('/events?page=0').expect(400);
      await t
        .http()
        .put('/events/reorder')
        .set(t.auth)
        .send({ ids: [] })
        .expect(200);
    });

    it('deletes an event and its image', async () => {
      await t.http().delete(`/events/${id}`).set(t.auth).expect(200);
      await settle();
      expect(filesIn(t.uploadRoot, 'images/events')).toHaveLength(0);
      await t.http().get(`/events/${id}`).expect(404);
    });
  });

  describe('uploads', () => {
    it('names a file by its checked type, not by the name sent', async () => {
      const res = await t
        .http()
        .post('/gallery')
        .set(t.auth)
        .field('description', 'Campus')
        .attach('image', Buffer.from('<script>x</script>'), {
          filename: 'evil.html',
          contentType: 'image/png',
        })
        .expect(201);
      expect(res.body.imageUrl).toMatch(/\.png$/);
    });

    it('rejects other file types', async () => {
      await t
        .http()
        .post('/gallery')
        .set(t.auth)
        .field('description', 'x')
        .attach('image', Buffer.from('x'), {
          filename: 'a.gif',
          contentType: 'image/gif',
        })
        .expect(400);
    });

    it('needs an image where one is required', async () => {
      const res = await t
        .http()
        .post('/achievements')
        .set(t.auth)
        .field('title', 't')
        .field('description', 'd')
        .field('date', '2026-01-05')
        .expect(400);
      expect(res.body.message).toBe('Image file is required');
    });

    it('deletes the uploaded file when the request fails', async () => {
      const before = filesIn(t.uploadRoot, 'images/achievements').length;
      await t
        .http()
        .post('/achievements')
        .set(t.auth)
        .field('description', 'no title')
        .field('date', '2026-01-05')
        .attach('image', PNG, png)
        .expect(400);
      await settle();
      expect(filesIn(t.uploadRoot, 'images/achievements')).toHaveLength(before);
    });
  });

  describe('notices and documents', () => {
    it('stores notice PDFs and their highlight flag', async () => {
      const res = await t
        .http()
        .post('/notices')
        .set(t.auth)
        .field('title', 'Admission')
        .field('highlight', 'true')
        .attach('file', PDF, pdf)
        .expect(201);
      expect(res.body).toMatchObject({ title: 'Admission', highlight: true });
      expect(res.body.fileUrl).toMatch(
        /\/uploads\/documents\/notices\/[0-9a-f-]{36}\.pdf$/,
      );
      await t
        .http()
        .post('/notices')
        .set(t.auth)
        .field('title', 'No file')
        .expect(400);
    });

    it('keeps each section separate and rejects unknown sections', async () => {
      const doc = await t
        .http()
        .post('/documents/magazines')
        .set(t.auth)
        .field('title', 'Mag 2026')
        .attach('file', PDF, pdf)
        .expect(201);
      expect(
        (await t.http().get('/documents/magazines').expect(200)).body,
      ).toHaveLength(1);
      expect(
        (await t.http().get('/documents/eoa').expect(200)).body,
      ).toHaveLength(0);
      await t.http().get(`/documents/eoa/${doc.body._id}`).expect(404);
      await t.http().get('/documents/bogus').expect(400);
      await t
        .http()
        .post('/documents/..%2Fx')
        .set(t.auth)
        .field('title', 'x')
        .attach('file', PDF, pdf)
        .expect(400);
    });
  });

  describe('faculty', () => {
    it('stores the joined date and computes experience', async () => {
      const res = await t
        .http()
        .post('/faculty')
        .set(t.auth)
        .field('name', 'Dr. A')
        .field('email', 'a@college.test')
        .field('department', 'CSE')
        .field('designation', 'Lecturer')
        .field('joinedDate', '2015-07-01')
        .field('education[]', 'M.Tech')
        .field(
          'publications',
          JSON.stringify([{ title: 'Paper', journal: 'J', year: '2020' }]),
        )
        .expect(201);
      expect(res.body).toMatchObject({
        joinedDate: '1 Jul 2015',
        joinedDateIso: '2015-07-01',
        phone: 'N/A',
        education: ['M.Tech'],
      });
      expect(res.body.experience).toBeGreaterThanOrEqual(10);
      expect(res.body.publications[0]).toMatchObject({ title: 'Paper' });
    });
  });

  describe('placements', () => {
    it('creates a year, merges departments into it and validates rows', async () => {
      const year = await t
        .http()
        .post('/placements')
        .set(t.auth)
        .send({
          year: '2025',
          departments: [
            { department: 'CSE', approvedIntake: 120, avgPackage: '4.5' },
          ],
        })
        .expect(201);
      const merged = await t
        .http()
        .post('/placements')
        .set(t.auth)
        .send({
          year: '2025',
          departments: [
            { department: 'Civil', approvedIntake: 60, avgPackage: '3.1' },
          ],
        })
        .expect(201);
      expect(merged.body._id).toBe(year.body._id);
      expect(merged.body.departments.map((d) => d.department)).toEqual([
        'Civil',
        'CSE',
      ]);
      await t
        .http()
        .post('/placements')
        .set(t.auth)
        .send({
          year: '25',
          departments: [{ department: 'X', approvedIntake: -1 }],
        })
        .expect(400);
    });
  });

  describe('single records', () => {
    it('saves the principal page and replaces the photo', async () => {
      expect((await t.http().get('/principal').expect(200)).body).toEqual({});
      await t
        .http()
        .put('/principal')
        .set(t.auth)
        .field('name', 'Dr. P')
        .field('message', 'Hello')
        .attach('image', PNG, png)
        .expect(200);
      const res = await t
        .http()
        .put('/principal')
        .set(t.auth)
        .field('message', 'Updated')
        .attach('image', PNG, png)
        .expect(200);
      expect(res.body).toMatchObject({ name: 'Dr. P', message: 'Updated' });
      await settle();
      expect(filesIn(t.uploadRoot, 'images/principal')).toHaveLength(1);
    });

    it('checks the contact details', async () => {
      await t
        .http()
        .put('/contact')
        .set(t.auth)
        .send({
          name: 'College',
          address: 'Road\nCity',
          phones: ['12'],
          email: 'a@b.in',
        })
        .expect(400);
      const res = await t
        .http()
        .put('/contact')
        .set(t.auth)
        .send({
          name: 'College',
          address: 'Road\nCity',
          phones: ['75088-55997'],
          email: 'info@college.test',
          socials: { instagram: 'https://www.instagram.com/college' },
        })
        .expect(200);
      expect(res.body.phones).toEqual(['75088-55997']);
      expect(res.body.socials).toEqual({
        facebook: '',
        instagram: 'https://www.instagram.com/college',
        linkedin: '',
        twitter: '',
      });
      await t
        .http()
        .put('/contact')
        .set(t.auth)
        .send({ ...res.body, socials: { twitter: 'not a link' } })
        .expect(400);
    });
  });

  describe('routes', () => {
    it('uploads media for use inside content', async () => {
      const image = await t
        .http()
        .post('/media/image')
        .set(t.auth)
        .attach('image', PNG, png)
        .expect(201);
      expect(image.body.url).toMatch(/\/uploads\/images\/blocks\/.+\.png$/);
      const file = await t
        .http()
        .post('/media/pdf')
        .set(t.auth)
        .attach('file', PDF, pdf)
        .expect(201);
      expect(file.body).toMatchObject({ name: 'file.pdf' });
    });

    it('updates with PUT', async () => {
      const story = await t
        .http()
        .post('/success-stories')
        .set(t.auth)
        .field('title', 'Story')
        .field('description', 'd')
        .attach('image', PNG, png)
        .expect(201);
      const res = await t
        .http()
        .put(`/success-stories/${story.body._id}`)
        .set(t.auth)
        .field('title', 'Story 3')
        .expect(200);
      expect(res.body.title).toBe('Story 3');
      await t
        .http()
        .patch(`/success-stories/${story.body._id}`)
        .set(t.auth)
        .expect(404);
    });
  });

  describe('system', () => {
    it('reports health and counts', async () => {
      expect((await t.http().get('/health').expect(200)).body).toMatchObject({
        status: 'ok',
        database: 'up',
      });
      const stats = await t.http().get('/stats').expect(200);
      expect(stats.body).toMatchObject({ faculty: 1, placementYears: 1 });
    });

    it('summarises the content for the admin dashboard', async () => {
      await t.http().get('/dashboard').expect(401);
      const res = await t.http().get('/dashboard').set(t.auth).expect(200);
      const { counts, reminders, recent } = res.body;
      expect(counts).toMatchObject({ faculty: 1, placementYears: 1 });

      expect(recent.length).toBeGreaterThan(3);
      expect(recent[0]).toMatchObject({
        section: 'successStories',
        title: 'Story 3',
        action: 'updated',
      });
      const times = recent.map((item) => item.updatedAt);
      expect([...times].sort().reverse()).toEqual(times);

      expect(reminders).toEqual([]);

      await t
        .db()
        .collection('notices')
        .insertOne({
          title: 'Old',
          file: '/f',
          highlight: true,
          createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
        });
      const later = await t.http().get('/dashboard').set(t.auth).expect(200);
      expect(later.body.reminders).toEqual([
        { type: 'old-highlights', count: 1, days: 30 },
      ]);
    });
  });
});
