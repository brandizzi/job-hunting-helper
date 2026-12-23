import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/**
 * A login session. `connect-pg-simple` creates, updates and expires these
 * rows, and chooses the column names. The app uses this entity only to delete
 * all the sessions of a user.
 */
@Entity()
export class Session {
  @PrimaryColumn('text')
  sid!: string;

  /** The session data written by `express-session`. */
  @Column('json')
  sess!: Record<string, unknown>;

  @Index()
  @Column('timestamptz')
  expire!: Date;
}
