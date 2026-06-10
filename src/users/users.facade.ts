import { Inject, Injectable } from '@nestjs/common';
import { PASSWORD_HASHER } from './password-hasher.service';
import type { PasswordHasher } from './password-hasher.service';
import { CreateUserDto, UpdateUserDto, UserResponseDto } from './users.dto';
import { UsersMapper } from './users.mapper';
import { UsersService } from './users.service';

export type UserResponse = UserResponseDto;

@Injectable()
export class UsersFacade {
  constructor(
    private readonly usersService: UsersService,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserResponse> {
    const user = await this.usersService.create({
      username: createUserDto.username,
      email: createUserDto.email,
      passwordHash: this.passwordHasher.hash(createUserDto.password),
    });

    return UsersMapper.toResponse(user);
  }

  async findAll(): Promise<UserResponse[]> {
    const users = await this.usersService.findAll();

    return users.map((user) => UsersMapper.toResponse(user));
  }

  async findOne(id: string): Promise<UserResponse> {
    const user = await this.usersService.findOne(id);

    return UsersMapper.toResponse(user);
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponse> {
    const user = await this.usersService.update(id, {
      username: updateUserDto.username,
      email: updateUserDto.email,
      passwordHash: updateUserDto.password
        ? this.passwordHasher.hash(updateUserDto.password)
        : undefined,
    });

    return UsersMapper.toResponse(user);
  }

  remove(id: string): Promise<void> {
    return this.usersService.remove(id);
  }
}
