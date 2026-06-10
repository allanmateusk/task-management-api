import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserToTask1778750000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE task ADD COLUMN user_id uuid NULL;`);
    await queryRunner.query(`CREATE INDEX task_user_id_idx ON task (user_id);`);
    await queryRunner.query(
      `ALTER TABLE task
        ADD CONSTRAINT task_user_fk
        FOREIGN KEY (user_id)
        REFERENCES "user" (id)
        ON DELETE CASCADE;`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE task DROP CONSTRAINT IF EXISTS task_user_fk;`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS task_user_id_idx;`);
    await queryRunner.query(`ALTER TABLE task DROP COLUMN IF EXISTS user_id;`);
  }
}
