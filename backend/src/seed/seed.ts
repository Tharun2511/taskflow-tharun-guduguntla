import 'reflect-metadata';
import bcrypt from 'bcrypt';
import { AppDataSource } from '../config/database';

async function seed(): Promise<void> {
  await AppDataSource.initialize();

  const password = await bcrypt.hash('password123', 12);

  // Upsert seed user — idempotent
  await AppDataSource.query(
    `INSERT INTO users (id, name, email, password)
     VALUES ('00000000-0000-0000-0000-000000000001', 'Test User', 'test@example.com', $1)
     ON CONFLICT (email) DO NOTHING`,
    [password]
  );

  await AppDataSource.query(
    `INSERT INTO projects (id, name, description, owner_id)
     VALUES (
       '00000000-0000-0000-0000-000000000010',
       'Demo Project',
       'A seeded demo project',
       '00000000-0000-0000-0000-000000000001'
     )
     ON CONFLICT (id) DO NOTHING`
  );

  await AppDataSource.query(
    `INSERT INTO tasks (id, title, description, status, priority, project_id, assignee_id, creator_id)
     VALUES
       ('00000000-0000-0000-0000-000000000100', 'Set up project structure', 'Initial repo scaffold', 'done', 'high',
        '00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
       ('00000000-0000-0000-0000-000000000101', 'Implement authentication', 'JWT login and register', 'in_progress', 'high',
        '00000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
       ('00000000-0000-0000-0000-000000000102', 'Write integration tests', 'Cover auth and task endpoints', 'todo', 'medium',
        '00000000-0000-0000-0000-000000000010', NULL, '00000000-0000-0000-0000-000000000001')
     ON CONFLICT (id) DO NOTHING`
  );

  console.log('Seed complete');
  await AppDataSource.destroy();
}

seed().catch((err: unknown) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
