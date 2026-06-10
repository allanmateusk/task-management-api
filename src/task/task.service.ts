import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskEntity, TaskStatus } from '../db/entities/task.entity';

export type CreateTaskInput = {
  title: string;
  description?: string;
  status?: TaskStatus;
  expirationDate: Date;
  userId: string;
};

export type UpdateTaskInput = Partial<CreateTaskInput>;

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(TaskEntity)
    private readonly taskRepository: Repository<TaskEntity>,
  ) {}

  async create(createTaskInput: CreateTaskInput): Promise<TaskEntity> {
    const task = this.taskRepository.create(createTaskInput);

    return this.taskRepository.save(task);
  }

  async findAll(): Promise<TaskEntity[]> {
    return this.taskRepository.find({
      order: {
        expirationDate: 'ASC',
      },
    });
  }

  async findByUserId(userId: string): Promise<TaskEntity[]> {
    return this.taskRepository.find({
      where: {
        userId,
      },
      order: {
        expirationDate: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<TaskEntity> {
    const task = await this.taskRepository.findOneBy({ id });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async update(
    id: string,
    updateTaskInput: UpdateTaskInput,
  ): Promise<TaskEntity> {
    const task = await this.findOne(id);

    this.taskRepository.merge(task, updateTaskInput);

    return this.taskRepository.save(task);
  }

  async remove(id: string): Promise<void> {
    const task = await this.findOne(id);

    await this.taskRepository.remove(task);
  }
}
