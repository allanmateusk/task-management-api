import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CreateQueueCommand,
  DeleteMessageCommand,
  GetQueueUrlCommand,
  Message,
  ReceiveMessageCommand,
  SendMessageCommand,
  SQSClient,
} from '@aws-sdk/client-sqs';

@Injectable()
export class SqsService {
  private readonly logger = new Logger(SqsService.name);
  private readonly client: SQSClient;
  private queueUrl?: string;

  constructor(private readonly configService: ConfigService) {
    const endpoint = this.configService.get<string>('SQS_ENDPOINT');

    this.client = new SQSClient({
      endpoint,
      region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: this.configService.get<string>(
          'AWS_ACCESS_KEY_ID',
          'test',
        ),
        secretAccessKey: this.configService.get<string>(
          'AWS_SECRET_ACCESS_KEY',
          'test',
        ),
      },
    });
  }

  async sendFifoMessage(input: {
    body: unknown;
    deduplicationId: string;
    groupId: string;
  }): Promise<void> {
    const queueUrl = await this.getTaskCreatedQueueUrl();

    await this.client.send(
      new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(input.body),
        MessageDeduplicationId: input.deduplicationId,
        MessageGroupId: input.groupId,
      }),
    );
  }

  async receiveMessages(): Promise<Message[]> {
    const queueUrl = await this.getTaskCreatedQueueUrl();
    const result = await this.client.send(
      new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: 10,
        WaitTimeSeconds: 20,
        VisibilityTimeout: 60,
      }),
    );

    return result.Messages ?? [];
  }

  async deleteMessage(receiptHandle: string): Promise<void> {
    const queueUrl = await this.getTaskCreatedQueueUrl();

    await this.client.send(
      new DeleteMessageCommand({
        QueueUrl: queueUrl,
        ReceiptHandle: receiptHandle,
      }),
    );
  }

  async getTaskCreatedQueueUrl(): Promise<string> {
    if (this.queueUrl) {
      return this.queueUrl;
    }

    const configuredQueueUrl = this.configService.get<string>(
      'SQS_TASK_CREATED_QUEUE_URL',
    );

    if (configuredQueueUrl) {
      this.queueUrl = configuredQueueUrl;
      return this.queueUrl;
    }

    const queueName = this.configService.get<string>(
      'SQS_TASK_CREATED_QUEUE_NAME',
      'task-created.fifo',
    );

    try {
      const result = await this.client.send(
        new GetQueueUrlCommand({
          QueueName: queueName,
        }),
      );

      this.queueUrl = result.QueueUrl;
    } catch {
      const result = await this.client.send(
        new CreateQueueCommand({
          QueueName: queueName,
          Attributes: {
            ContentBasedDeduplication: 'false',
            FifoQueue: 'true',
            VisibilityTimeout: '60',
          },
        }),
      );

      this.queueUrl = result.QueueUrl;
      this.logger.log(`Created SQS FIFO queue ${queueName}`);
    }

    if (!this.queueUrl) {
      throw new Error(`Could not resolve SQS queue URL for ${queueName}`);
    }

    return this.queueUrl;
  }
}
