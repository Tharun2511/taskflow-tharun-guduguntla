import 'reflect-metadata';
import request from 'supertest';
import { app } from '../src/app';
import { TestDataSource, clearDb } from './helpers/testDb';

let token: string;
let projectId: string;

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
  token = '';
  projectId = '';
});

afterAll(async () => {
  const { AppDataSource } = await import('../src/config/database');
  if (AppDataSource.isInitialized) await AppDataSource.destroy();
  if (TestDataSource.isInitialized) await TestDataSource.destroy();
});

async function setupUserAndProject() {
  const authRes = await request(app).post('/auth/register').send({
    name: 'Tester', email: 'tester@test.com', password: 'password123',
  });
  token = authRes.body.token as string;

  const projRes = await request(app)
    .post('/projects')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'Test Project' });
  projectId = projRes.body.id as string;
}

describe('POST /projects/:id/tasks', () => {
  it('creates a task and returns 201', async () => {
    await setupUserAndProject();

    const res = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'My Task', priority: 'high' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('My Task');
    expect(res.body.priority).toBe('high');
    expect(res.body.status).toBe('todo');
  });

  it('returns 400 when title is missing', async () => {
    await setupUserAndProject();

    const res = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.fields).toHaveProperty('title');
  });
});

describe('GET /projects/:id/tasks', () => {
  it('filters tasks by status', async () => {
    await setupUserAndProject();

    await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Todo Task', status: 'todo' });

    await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Done Task', status: 'done' });

    const res = await request(app)
      .get(`/projects/${projectId}/tasks?status=todo`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.tasks[0].status).toBe('todo');
  });

  it('paginates tasks correctly', async () => {
    await setupUserAndProject();

    // Create 5 tasks
    for (let i = 0; i < 5; i++) {
      await request(app)
        .post(`/projects/${projectId}/tasks`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: `Task ${i}` });
    }

    const res = await request(app)
      .get(`/projects/${projectId}/tasks?page=1&limit=2`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(2);
    expect(res.body.total).toBe(5);
    expect(res.body.totalPages).toBe(3);
  });
});

describe('PATCH /tasks/:id', () => {
  it('updates task status', async () => {
    await setupUserAndProject();

    const createRes = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Update Me' });

    const taskId = createRes.body.id as string;

    const res = await request(app)
      .patch(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'done' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('done');
  });

  it('returns 400 for invalid status', async () => {
    await setupUserAndProject();

    const createRes = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task X' });

    const res = await request(app)
      .patch(`/tasks/${createRes.body.id as string}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'invalid_status' });

    expect(res.status).toBe(400);
    expect(res.body.fields).toHaveProperty('status');
  });
});

describe('DELETE /tasks/:id', () => {
  it('allows project owner to delete a task', async () => {
    await setupUserAndProject();

    const createRes = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Delete Me' });

    const taskId = createRes.body.id as string;

    const res = await request(app)
      .delete(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it('returns 403 when non-owner tries to delete', async () => {
    await setupUserAndProject();

    const createRes = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Protected Task' });

    // Register a second user
    const otherRes = await request(app).post('/auth/register').send({
      name: 'Other', email: 'other@test.com', password: 'password123',
    });
    const otherToken = otherRes.body.token as string;

    const res = await request(app)
      .delete(`/tasks/${createRes.body.id as string}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(res.status).toBe(403);
  });
});
