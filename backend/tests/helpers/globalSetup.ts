import 'reflect-metadata';
import { TestDataSource } from './testDb';

export default async function globalSetup(): Promise<void> {
  process.env.DATABASE_URL =
    process.env.TEST_DATABASE_URL ??
    'postgresql://taskflow:taskflow_pass@localhost:5432/taskflow_test';
  process.env.JWT_SECRET = 'test_jwt_secret_for_integration_tests';
  process.env.NODE_ENV = 'test';

  await TestDataSource.initialize();
  await TestDataSource.runMigrations({ transaction: 'all' });
  await TestDataSource.destroy();
}
