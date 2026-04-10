import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey, TableIndex } from 'typeorm';

export class AddTaskCreatorId1700000003000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'tasks',
      new TableColumn({ name: 'creator_id', type: 'uuid', isNullable: true })
    );

    await queryRunner.createForeignKey(
      'tasks',
      new TableForeignKey({
        name: 'FK_tasks_creator',
        columnNames: ['creator_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      })
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({ name: 'IDX_tasks_creator_id', columnNames: ['creator_id'] })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('tasks', 'IDX_tasks_creator_id');
    await queryRunner.dropForeignKey('tasks', 'FK_tasks_creator');
    await queryRunner.dropColumn('tasks', 'creator_id');
  }
}
