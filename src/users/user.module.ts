import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '../db/entities/user.entity';
import {
  PASSWORD_HASHER,
  Sha256PasswordHasher,
} from './password-hasher.service';
import { UsersFacade } from './users.facade';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [UsersController],
  providers: [
    UsersFacade,
    UsersService,
    {
      provide: PASSWORD_HASHER,
      useClass: Sha256PasswordHasher,
    },
  ],
  exports: [UsersService],
})
export class UsersModule {}
