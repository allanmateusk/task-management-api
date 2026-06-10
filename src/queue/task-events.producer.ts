import { Injectable, Logger } from '@nestjs/common';
import { SqsService } from './sqs.service';

export type TaskCreatedEvent = {
  event: 'task.created';
  taskId: string;
  userId: string;
  createdAt: string;
};

@Injectable()
export class TaskEventsProducer {
  private readonly logger = new Logger(TaskEventsProducer.name);

  constructor(private readonly sqsService: SqsService) {}

  async publishTaskCreated(input: {
    taskId: string;
    userId: string;
  }): Promise<void> {
    const event: TaskCreatedEvent = {
      event: 'task.created',
      taskId: input.taskId,
      userId: input.userId,
      createdAt: new Date().toISOString(),
    };

    await this.sqsService.sendFifoMessage({
      body: event,
      deduplicationId: input.taskId,
      groupId: input.userId,
    });

    this.logger.log(`Published task.created event for task ${input.taskId}`);
  }
}
