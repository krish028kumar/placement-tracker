process.env.JWT_SECRET = 'test_secret';
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
let token;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('Auth', () => {
  it('registers a user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Krish', email: 'k@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });

  it('rejects duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Krish', email: 'k@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  it('rejects invalid registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'bad', password: '1' });
    expect(res.status).toBe(400);
  });

  it('logs in and rejects wrong password', async () => {
    const ok = await request(app).post('/api/auth/login').send({ email: 'k@test.com', password: 'secret123' });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login').send({ email: 'k@test.com', password: 'wrong' });
    expect(bad.status).toBe(401);
  });
});

describe('Applications', () => {
  let id;
  const auth = () => ({ Authorization: `Bearer ${token}` });

  it('blocks unauthenticated access', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('validates required fields', async () => {
    const res = await request(app).post('/api/applications').set(auth()).send({ company: '' });
    expect(res.status).toBe(400);
  });

  it('creates an application', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set(auth())
      .send({ company: 'Frigga Cloud', role: 'SDE Intern', status: 'Interview' });
    expect(res.status).toBe(201);
    id = res.body._id;
  });

  it('lists, filters and searches', async () => {
    const all = await request(app).get('/api/applications').set(auth());
    expect(all.body.count).toBe(1);
    const filtered = await request(app).get('/api/applications?status=Offer').set(auth());
    expect(filtered.body.count).toBe(0);
    const search = await request(app).get('/api/applications?search=frigga').set(auth());
    expect(search.body.count).toBe(1);
  });

  it('updates an application', async () => {
    const res = await request(app).put(`/api/applications/${id}`).set(auth()).send({ status: 'Offer' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Offer');
  });

  it('returns stats', async () => {
    const res = await request(app).get('/api/applications/stats').set(auth());
    expect(res.body.Offer).toBe(1);
    expect(res.body.Total).toBe(1);
  });

  it('handles invalid id and not found', async () => {
    const bad = await request(app).get('/api/applications/123').set(auth());
    expect(bad.status).toBe(400);
    const missing = await request(app)
      .get(`/api/applications/${new mongoose.Types.ObjectId()}`)
      .set(auth());
    expect(missing.status).toBe(404);
  });

  it('deletes an application', async () => {
    const res = await request(app).delete(`/api/applications/${id}`).set(auth());
    expect(res.status).toBe(200);
  });
});
