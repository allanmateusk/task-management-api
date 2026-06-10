import { UserEntity } from '../db/entities/user.entity';
import { UserResponseDto } from './users.dto';

export class UsersMapper {
  static toResponse(user: UserEntity): UserResponseDto {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
    };
  }
}
