import { TestDataSource } from './testDb';

export default async function globalTeardown(): Promise<void> {
  if (!TestDataSource.isInitialized) {
    await TestDataSource.initialize();
  }
  // Drop all tables (clean slate for next run)
  await TestDataSource.query('DROP TABLE IF EXISTS tasks CASCADE');
  await TestDataSource.query('DROP TABLE IF EXISTS projects CASCADE');
  await TestDataSource.query('DROP TABLE IF EXISTS users CASCADE');
  await TestDataSource.query('DROP TABLE IF EXISTS migrations CASCADE');
  await TestDataSource.query('DROP TYPE IF EXISTS task_status CASCADE');
  await TestDataSource.query('DROP TYPE IF EXISTS task_priority CASCADE');
  await TestDataSource.destroy();
}
