import 'reflect-metadata';
import { AppDataSource } from '../config/database';

async function runMigrations(): Promise<void> {
  await AppDataSource.initialize();
  console.log('Running migrations...');
  const migrations = await AppDataSource.runMigrations({ transaction: 'all' });
  console.log(`Ran ${migrations.length} migration(s)`);
  await AppDataSource.destroy();
}

runMigrations().catch((err: unknown) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
