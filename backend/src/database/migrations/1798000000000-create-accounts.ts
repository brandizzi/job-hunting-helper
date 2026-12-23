import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Users, their applicants, invitations and login sessions. */
export class CreateAccounts1798000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // "user" is a reserved word in PostgreSQL, so it is always quoted.
    await queryRunner.query(`
      CREATE TABLE "user" (
        id uuid CONSTRAINT user_pkey PRIMARY KEY DEFAULT gen_random_uuid(),
        email text NOT NULL,
        password_hash text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX user_email_key ON "user" (lower(email))
    `);

    // The name is empty until the profile is first saved (TRD 4.2).
    await queryRunner.query(`
      CREATE TABLE applicant (
        id uuid CONSTRAINT applicant_pkey PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id uuid NOT NULL
          CONSTRAINT applicant_user_id_key UNIQUE
          CONSTRAINT applicant_user_id_fkey
            REFERENCES "user" (id) ON DELETE CASCADE,
        name text,
        email text NOT NULL,
        description text,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    // An operator's invitation has no inviting user (TRD 5.5).
    await queryRunner.query(`
      CREATE TABLE invitation (
        id uuid CONSTRAINT invitation_pkey PRIMARY KEY DEFAULT gen_random_uuid(),
        created_by uuid
          CONSTRAINT invitation_created_by_fkey
            REFERENCES "user" (id) ON DELETE CASCADE,
        email text,
        token_hash text NOT NULL CONSTRAINT invitation_token_hash_key UNIQUE,
        created_at timestamptz NOT NULL DEFAULT now(),
        expires_at timestamptz NOT NULL,
        used_at timestamptz
      )
    `);
    await queryRunner.query(`
      CREATE INDEX invitation_created_by_idx ON invitation (created_by)
    `);

    // Column names are the ones connect-pg-simple expects.
    await queryRunner.query(`
      CREATE TABLE session (
        sid text CONSTRAINT session_pkey PRIMARY KEY,
        sess json NOT NULL,
        expire timestamptz NOT NULL
      )
    `);
    await queryRunner.query(`
      CREATE INDEX session_expire_idx ON session (expire)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE session');
    await queryRunner.query('DROP TABLE invitation');
    await queryRunner.query('DROP TABLE applicant');
    await queryRunner.query('DROP TABLE "user"');
  }
}
