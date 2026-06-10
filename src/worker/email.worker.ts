import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { EmailService } from '../email/email.service';
import { SqsService } from '../queue/sqs.service';
import { TaskCreatedEvent } from '../queue/task-events.producer';
import { TaskService } from '../task/task.service';
import { UsersService } from '../users/users.service';

const logger = new Logger('EmailWorker');

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });
  const sqsService = app.get(SqsService, { strict: false });
  const emailService = app.get(EmailService, { strict: false });
  const taskService = app.get(TaskService, { strict: false });
  const usersService = app.get(UsersService, { strict: false });

  logger.log('Email worker started');

  process.on('SIGTERM', () => {
    logger.log('Email worker received SIGTERM');
    void app.close().then(() => process.exit(0));
  });

  while (true) {
    const messages = await sqsService.receiveMessages();

    for (const message of messages) {
      if (!message.ReceiptHandle) {
        continue;
      }

      try {
        const event = parseTaskCreatedEvent(message.Body);
        const task = await taskService.findOne(event.taskId);
        const user = await usersService.findOne(event.userId);

        await emailService.sendTaskCreatedEmail({
          toEmail: user.email,
          username: user.username,
          taskTitle: task.title,
          taskDescription: task.description,
          expirationDate: task.expirationDate,
        });

        await sqsService.deleteMessage(message.ReceiptHandle);
      } catch (error) {
        const messageText =
          error instanceof Error ? error.message : String(error);
        logger.error(`Could not process SQS message: ${messageText}`);
      }
    }
  }
}

function parseTaskCreatedEvent(body: string | undefined): TaskCreatedEvent {
  if (!body) {
    throw new Error('SQS message body is empty');
  }

  const event = JSON.parse(body) as Partial<TaskCreatedEvent>;

  if (
    event.event !== 'task.created' ||
    !event.taskId ||
    !event.userId ||
    !event.createdAt
  ) {
    throw new Error('Invalid task.created event payload');
  }

  return event as TaskCreatedEvent;
}

void bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  logger.error(`Email worker failed to start: ${message}`);
  process.exit(1);
});
