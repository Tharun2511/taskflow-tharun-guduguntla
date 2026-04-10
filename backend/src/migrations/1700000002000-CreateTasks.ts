import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateTasks1700000002000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done')`
    );
    await queryRunner.query(
      `CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high')`
    );

    await queryRunner.createTable(
      new Table({
        name: 'tasks',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          { name: 'title', type: 'varchar', length: '300' },
          { name: 'description', type: 'text', isNullable: true },
          {
            name: 'status',
            type: 'task_status',
            default: `'todo'`,
          },
          {
            name: 'priority',
            type: 'task_priority',
            default: `'medium'`,
          },
          { name: 'project_id', type: 'uuid' },
          { name: 'assignee_id', type: 'uuid', isNullable: true },
          { name: 'due_date', type: 'date', isNullable: true },
          {
            name: 'created_at',
            type: 'timestamp with time zone',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp with time zone',
            default: 'now()',
          },
        ],
      }),
      true
    );

    await queryRunner.createForeignKey(
      'tasks',
      new TableForeignKey({
        name: 'FK_tasks_project',
        columnNames: ['project_id'],
        referencedTableName: 'projects',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      })
    );

    await queryRunner.createForeignKey(
      'tasks',
      new TableForeignKey({
        name: 'FK_tasks_assignee',
        columnNames: ['assignee_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({ name: 'IDX_tasks_project_id', columnNames: ['project_id'] })
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_project_status',
        columnNames: ['project_id', 'status'],
      })
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({ name: 'IDX_tasks_assignee_id', columnNames: ['assignee_id'] })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('tasks');
    await queryRunner.query(`DROP TYPE IF EXISTS task_status`);
    await queryRunner.query(`DROP TYPE IF EXISTS task_priority`);
  }
}
