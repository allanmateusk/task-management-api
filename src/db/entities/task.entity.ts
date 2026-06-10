import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';

export enum TaskStatus {
  TO_DO = 'TO_DO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

@Entity({ name: 'task' })
export class TaskEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 256 })
  title: string;

  @Column({ length: 512, nullable: true, type: 'varchar' })
  description?: string | null;

  @Column({ default: TaskStatus.TO_DO, length: 50, type: 'varchar' })
  status: TaskStatus;

  @Column({ name: 'expiration_date', type: 'timestamptz' })
  expirationDate: Date;

  @Column({ name: 'user_id', nullable: true, type: 'uuid' })
  userId?: string | null;

  @ManyToOne(() => UserEntity, (user) => user.tasks, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity | null;
}
