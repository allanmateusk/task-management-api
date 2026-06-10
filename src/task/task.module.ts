import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskEntity } from '../db/entities/task.entity';
import { QueueModule } from '../queue/queue.module';
import { UsersModule } from '../users/user.module';
import { TaskController, UserTasksController } from './task.controller';
import { TaskFacade } from './task.facade';
import { TaskService } from './task.service';

@Module({
  imports: [TypeOrmModule.forFeature([TaskEntity]), UsersModule, QueueModule],
  controllers: [TaskController, UserTasksController],
  providers: [TaskFacade, TaskService],
})
export class TaskModule {}
