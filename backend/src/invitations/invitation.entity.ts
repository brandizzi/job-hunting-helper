import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { User } from '../users/user.entity.ts';

/** A single-use, time-limited permission to create an account. */
@Entity()
@Unique(['tokenHash'])
export class Invitation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Null when the operator created the invitation. */
  @Index()
  @Column('uuid', { name: 'created_by', nullable: true })
  createdById!: string | null;

  /** Present only when a query loads it. */
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by' })
  createdBy?: Relation<User> | null;

  /** When set, the account must be created with this email. */
  @Column('text', { nullable: true })
  email!: string | null;

  /** SHA-256 of the token. The token itself is never stored. */
  @Column('text')
  tokenHash!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @Column('timestamptz')
  expiresAt!: Date;

  /** Null until an account is created from the invitation. */
  @Column('timestamptz', { nullable: true })
  usedAt!: Date | null;
}
