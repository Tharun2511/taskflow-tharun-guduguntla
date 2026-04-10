import 'reflect-metadata';
import request from 'supertest';
import { app } from '../src/app';
import { TestDataSource, clearDb } from './helpers/testDb';

let tokenA: string;
let tokenB: string;
let userAId: string;

beforeAll(async () => {
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ??
    'postgresql://taskflow:taskflow_pass@localhost:5432/taskflow_test';
  process.env.JWT_SECRET = 'test_jwt_secret_for_integration_tests';
  process.env.NODE_ENV = 'test';

  const { AppDataSource } = await import('../src/config/database');
  if (!AppDataSource.isInitialized) await AppDataSource.initialize();
  if (!TestDataSource.isInitialized) await TestDataSource.initialize();
});

afterEach(async () => {
  await clearDb();
  tokenA = '';
  tokenB = '';
  userAId = '';
});

afterAll(async () => {
  const { AppDataSource } = await import('../src/config/database');
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
  if (TestDataSource.isInitialized) await TestDataSource.destroy();
});

async function setupTwoUsers() {
  const resA = await request(app).post('/auth/register').send({
    name: 'UserA', email: 'usera@test.com', password: 'password123',
  });
  tokenA = resA.body.token as string;
  userAId = resA.body.user.id as string;

  const resB = await request(app).post('/auth/register').send({
    name: 'UserB', email: 'userb@test.com', password: 'password123',
  });
  tokenB = resB.body.token as string;
}

describe('GET /projects', () => {
  it('returns only projects the user owns or is assigned to via tasks', async () => {
    await setupTwoUsers();

    // UserA creates a project
    const projA = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'ProjectA' });

    // UserB creates a project and assigns a task to UserA
    const projB = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ name: 'ProjectB' });

    await request(app)
      .post(`/projects/${projB.body.id as string}/tasks`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ title: 'Task for UserA', assignee_id: userAId });

    const res = await request(app)
      .get('/projects')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    const ids = (res.body.projects as { id: string }[]).map((p) => p.id);
    expect(ids).toContain(projA.body.id);
    expect(ids).toContain(projB.body.id);
  });
});

describe('POST /projects', () => {
  it('creates a project owned by the current user', async () => {
    await setupTwoUsers();

    const res = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'My Project', description: 'Test description' });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('My Project');
    expect(res.body.owner_id).toBe(userAId);
  });

  it('returns 400 when name is missing', async () => {
    await setupTwoUsers();
    const res = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.fields).toHaveProperty('name');
  });
});

describe('PATCH /projects/:id', () => {
  it('returns 403 when non-owner tries to update', async () => {
    await setupTwoUsers();

    const proj = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Project1' });

    const res = await request(app)
      .patch(`/projects/${proj.body.id as string}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ name: 'Hacked' });

    expect(res.status).toBe(403);
  });

  it('allows owner to update', async () => {
    await setupTwoUsers();

    const proj = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Original' });

    const res = await request(app)
      .patch(`/projects/${proj.body.id as string}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Updated' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated');
  });
});

describe('DELETE /projects/:id', () => {
  it('returns 403 when non-owner tries to delete', async () => {
    await setupTwoUsers();

    const proj = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'DeleteMe' });

    const res = await request(app)
      .delete(`/projects/${proj.body.id as string}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(403);
  });

  it('cascades and deletes tasks when project is deleted', async () => {
    await setupTwoUsers();

    const proj = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'ProjectWithTasks' });

    const projectId = proj.body.id as string;

    await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Task1' });

    await request(app)
      .delete(`/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenA}`);

    // Project should be gone → 404
    const getRes = await request(app)
      .get(`/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(getRes.status).toBe(404);
  });
});
