import { Injectable, Logger } from '@nestjs/common';
import { TaskEntity } from '../db/entities/task.entity';
import { TaskEventsProducer } from '../queue/task-events.producer';
import { UsersService } from '../users/users.service';
import { CreateTaskDto, TaskResponseDto, UpdateTaskDto } from './task.dto';
import { TaskMapper } from './task.mapper';
import { TaskService } from './task.service';

export type TaskResponse = TaskResponseDto;

@Injectable()
export class TaskFacade {
  private readonly logger = new Logger(TaskFacade.name);

  constructor(
    private readonly taskService: TaskService,
    private readonly usersService: UsersService,
    private readonly taskEventsProducer: TaskEventsProducer,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<TaskResponse> {
    await this.usersService.findOne(createTaskDto.userId);

    const task = await this.taskService.create({
      ...createTaskDto,
      expirationDate: new Date(createTaskDto.expirationDate),
    });

    await this.publishTaskCreated(task);

    return TaskMapper.toResponse(task);
  }

  async findAll(): Promise<TaskResponse[]> {
    const tasks = await this.taskService.findAll();

    return tasks.map((task) => TaskMapper.toResponse(task));
  }

  async findOne(id: string): Promise<TaskResponse> {
    const task = await this.taskService.findOne(id);

    return TaskMapper.toResponse(task);
  }

  async findByUserId(userId: string): Promise<TaskResponse[]> {
    await this.usersService.findOne(userId);

    const tasks = await this.taskService.findByUserId(userId);

    return tasks.map((task) => TaskMapper.toResponse(task));
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponse> {
    if (updateTaskDto.userId) {
      await this.usersService.findOne(updateTaskDto.userId);
    }

    const task = await this.taskService.update(id, {
      ...updateTaskDto,
      expirationDate: updateTaskDto.expirationDate
        ? new Date(updateTaskDto.expirationDate)
        : undefined,
    });

    return TaskMapper.toResponse(task);
  }

  remove(id: string): Promise<void> {
    return this.taskService.remove(id);
  }

  private async publishTaskCreated(task: TaskEntity): Promise<void> {
    if (!task.userId) {
      return;
    }

    try {
      await this.taskEventsProducer.publishTaskCreated({
        taskId: task.id,
        userId: task.userId,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Could not publish task.created event: ${message}`);
    }
  }
}
