import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { DbModule } from './db/db.modules';
import { EmailModule } from './email/email.module';
import { TaskModule } from './task/task.module';
import { UsersModule } from './users/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DbModule,
    EmailModule,
    UsersModule,
    TaskModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
