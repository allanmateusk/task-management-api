import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Task Management API')
    .setDescription('API REST para gerenciar usuarios e tarefas.')
    .setVersion('1.0')
    .addTag('health', 'Status da API')
    .addTag('users', 'Operacoes de usuarios')
    .addTag('tasks', 'Operacoes de tarefas')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
