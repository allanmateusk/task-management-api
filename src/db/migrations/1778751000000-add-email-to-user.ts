import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEmailToUser1778751000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" ADD COLUMN email varchar(256);`,
    );
    await queryRunner.query(
      `UPDATE "user" SET email = username || '@example.com' WHERE email IS NULL;`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ALTER COLUMN email SET NOT NULL;`,
    );
    await queryRunner.query(
      `ALTER TABLE "user" ADD CONSTRAINT user_un_email UNIQUE (email);`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT IF EXISTS user_un_email;`,
    );
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN IF EXISTS email;`);
  }
}
