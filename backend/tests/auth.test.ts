import 'reflect-metadata';
import request from 'supertest';
import { app } from '../src/app';
import { TestDataSource, clearDb } from './helpers/testDb';

beforeAll(async () => {
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ??
    'postgresql://taskflow:taskflow_pass@localhost:5432/taskflow_test';
  process.env.JWT_SECRET = 'test_jwt_secret_for_integration_tests';
  process.env.NODE_ENV = 'test';

  // Re-use the already-initialized app data source
  const { AppDataSource } = await import('../src/config/database');
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }

  if (!TestDataSource.isInitialized) {
    await TestDataSource.initialize();
  }
});

afterEach(async () => {
  await clearDb();
});

afterAll(async () => {
  const { AppDataSource } = await import('../src/config/database');
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
  if (TestDataSource.isInitialized) await TestDataSource.destroy();
});

describe('POST /auth/register', () => {
  it('creates a user and returns 201 with token', async () => {
    const res = await request(app).post('/auth/register').send({
      name: 'Alice',
      email: 'alice@test.com',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toMatchObject({
      name: 'Alice',
      email: 'alice@test.com',
    });
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('returns 400 with field error on duplicate email', async () => {
    await request(app).post('/auth/register').send({
      name: 'Alice',
      email: 'dup@test.com',
      password: 'password123',
    });

    const res = await request(app).post('/auth/register').send({
      name: 'Alice2',
      email: 'dup@test.com',
      password: 'password456',
    });

    expect(res.status).toBe(400);
    expect(res.body.fields).toHaveProperty('email');
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app).post('/auth/register').send({ name: 'Alice' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('validation failed');
    expect(res.body.fields).toHaveProperty('email');
    expect(res.body.fields).toHaveProperty('password');
  });
});

describe('POST /auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/auth/register').send({
      name: 'Bob',
      email: 'bob@test.com',
      password: 'password123',
    });
  });

  it('returns 200 with token on valid credentials', async () => {
    const res = await request(app).post('/auth/login').send({
      email: 'bob@test.com',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('bob@test.com');
  });

  it('returns 401 on wrong password', async () => {
    const res = await request(app).post('/auth/login').send({
      email: 'bob@test.com',
      password: 'wrongpassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('unauthorized');
  });

  it('returns 401 for non-existent email', async () => {
    const res = await request(app).post('/auth/login').send({
      email: 'nobody@test.com',
      password: 'password123',
    });

    expect(res.status).toBe(401);
  });
});

describe('Protected routes', () => {
  it('returns 401 when no token is provided', async () => {
    const res = await request(app).get('/projects');
    expect(res.status).toBe(401);
  });

  it('returns 401 when token is invalid', async () => {
    const res = await request(app)
      .get('/projects')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.status).toBe(401);
  });
});
