import { TaskEntity } from '../db/entities/task.entity';
import { TaskResponseDto } from './task.dto';

export class TaskMapper {
  static toResponse(task: TaskEntity): TaskResponseDto {
    return {
      id: task.id,
      title: task.title,
      description: task.description ?? null,
      status: task.status,
      expirationDate: task.expirationDate,
      userId: task.userId ?? null,
    };
  }
}
