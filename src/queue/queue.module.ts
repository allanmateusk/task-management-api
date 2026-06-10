import { Module } from '@nestjs/common';
import { TaskEventsProducer } from './task-events.producer';
import { SqsService } from './sqs.service';

@Module({
  providers: [SqsService, TaskEventsProducer],
  exports: [SqsService, TaskEventsProducer],
})
export class QueueModule {}
