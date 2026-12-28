import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/** What the app keeps in a session. */
export interface SessionContent {
  /** Missing when nobody is logged in. */
  userId?: string;
}

/**
 * A login session. `connect-pg-simple` creates, updates and expires these
 * rows, and chooses the column names. The app uses this entity only to delete
 * all the sessions of a user.
 */
@Entity()
export class Session {
  @PrimaryColumn('text')
  sid!: string;

  /** Written by `express-session`, which adds its own data about the cookie. */
  @Column('json')
  sess!: SessionContent;

  @Index()
  @Column('timestamptz')
  expire!: Date;
}
