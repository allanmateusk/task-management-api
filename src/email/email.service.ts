import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { send } from '@emailjs/nodejs';

type EmailJsSend = (
  serviceId: string,
  templateId: string,
  templateParams?: Record<string, unknown>,
  options?: {
    publicKey?: string;
    privateKey?: string;
  },
) => Promise<unknown>;

const sendEmailJs = send as EmailJsSend;

export type TaskCreatedEmailInput = {
  toEmail: string;
  username: string;
  taskTitle: string;
  taskDescription?: string | null;
  expirationDate: Date;
};

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendTaskCreatedEmail(input: TaskCreatedEmailInput): Promise<void> {
    if (!this.isEmailJsConfigured()) {
      this.logger.warn(
        `EmailJS is not configured. Skipping email to ${input.toEmail}`,
      );
      return;
    }

    await sendEmailJs(
      this.configService.getOrThrow<string>('EMAILJS_SERVICE_ID'),
      this.configService.getOrThrow<string>('EMAILJS_TEMPLATE_ID'),
      {
        to_email: input.toEmail,
        user_name: input.username,
        task_title: input.taskTitle,
        task_description: input.taskDescription ?? '',
        expiration_date: input.expirationDate.toISOString(),
      },
      {
        publicKey: this.configService.getOrThrow<string>('EMAILJS_PUBLIC_KEY'),
        privateKey: this.configService.getOrThrow<string>(
          'EMAILJS_PRIVATE_KEY',
        ),
      },
    );

    this.logger.log(`Task created email sent to ${input.toEmail}`);
  }

  private isEmailJsConfigured(): boolean {
    return [
      'EMAILJS_SERVICE_ID',
      'EMAILJS_TEMPLATE_ID',
      'EMAILJS_PUBLIC_KEY',
      'EMAILJS_PRIVATE_KEY',
    ].every((key) => Boolean(this.configService.get<string>(key)));
  }
}
