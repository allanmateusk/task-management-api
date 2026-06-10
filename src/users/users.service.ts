import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../db/entities/user.entity';

export type CreateUserInput = {
  username: string;
  email: string;
  passwordHash: string;
};

export type UpdateUserInput = Partial<CreateUserInput>;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async create(createUserInput: CreateUserInput): Promise<UserEntity> {
    const user = this.userRepository.create(createUserInput);

    try {
      return await this.userRepository.save(user);
    } catch (error) {
      this.handlePersistenceError(error);
    }
  }

  async findAll(): Promise<UserEntity[]> {
    return this.userRepository.find({
      order: {
        username: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<UserEntity> {
    return this.findEntity(id);
  }

  async update(
    id: string,
    updateUserInput: UpdateUserInput,
  ): Promise<UserEntity> {
    const user = await this.findEntity(id);

    if (updateUserInput.username !== undefined) {
      user.username = updateUserInput.username;
    }

    if (updateUserInput.passwordHash !== undefined) {
      user.passwordHash = updateUserInput.passwordHash;
    }

    try {
      return await this.userRepository.save(user);
    } catch (error) {
      this.handlePersistenceError(error);
    }
  }

  async remove(id: string): Promise<void> {
    const user = await this.findEntity(id);

    await this.userRepository.remove(user);
  }

  private async findEntity(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findOneBy({ id });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  private handlePersistenceError(error: unknown): never {
    if (this.isUniqueConstraintError(error)) {
      throw new ConflictException('Username or email already exists');
    }

    throw error;
  }

  private isUniqueConstraintError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    );
  }
}
