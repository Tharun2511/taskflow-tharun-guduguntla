import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from '../../src/entities/User';
import { Project } from '../../src/entities/Project';
import { Task } from '../../src/entities/Task';

const TEST_DB_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://taskflow:taskflow_pass@localhost:5432/taskflow_test';

export const TestDataSource = new DataSource({
  type: 'postgres',
  url: TEST_DB_URL,
  entities: [User, Project, Task],
  migrations: [__dirname + '/../../src/migrations/*.{ts,js}'],
  synchronize: false,
  logging: false,
});

export async function clearDb(): Promise<void> {
  // Delete in FK-safe order
  await TestDataSource.query('DELETE FROM tasks');
  await TestDataSource.query('DELETE FROM projects');
  await TestDataSource.query('DELETE FROM users');
}
