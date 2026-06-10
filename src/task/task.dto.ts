import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { TaskStatus } from '../db/entities/task.entity';

export class CreateTaskDto {
  @ApiProperty({
    example: 'Estudar NestJS',
    maxLength: 256,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  title: string;

  @ApiPropertyOptional({
    example: 'Criar uma API com TypeORM',
    maxLength: 512,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  description?: string;

  @ApiPropertyOptional({
    enum: TaskStatus,
    example: TaskStatus.TO_DO,
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiProperty({
    example: '2026-05-20T12:00:00.000Z',
  })
  @IsDateString()
  expirationDate: string;

  @ApiProperty({
    example: '8f4f85f3-6c8d-4f7e-9a8c-7ceec4105b2f',
    format: 'uuid',
  })
  @IsUUID()
  userId: string;
}

export class UpdateTaskDto {
  @ApiPropertyOptional({
    example: 'Estudar NestJS',
    maxLength: 256,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  title?: string;

  @ApiPropertyOptional({
    example: 'Criar uma API com TypeORM',
    maxLength: 512,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  description?: string;

  @ApiPropertyOptional({
    enum: TaskStatus,
    example: TaskStatus.IN_PROGRESS,
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({
    example: '2026-05-20T12:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @ApiPropertyOptional({
    example: '8f4f85f3-6c8d-4f7e-9a8c-7ceec4105b2f',
    format: 'uuid',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;
}

export class TaskResponseDto {
  @ApiProperty({
    example: 'e55f83f3-74c0-4bd8-9ea5-2b2e6d816b8e',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    example: 'Estudar NestJS',
  })
  title: string;

  @ApiPropertyOptional({
    example: 'Criar uma API com TypeORM',
    nullable: true,
  })
  description?: string | null;

  @ApiProperty({
    enum: TaskStatus,
    example: TaskStatus.TO_DO,
  })
  status: TaskStatus;

  @ApiProperty({
    example: '2026-05-20T12:00:00.000Z',
  })
  expirationDate: Date;

  @ApiPropertyOptional({
    example: '8f4f85f3-6c8d-4f7e-9a8c-7ceec4105b2f',
    format: 'uuid',
    nullable: true,
  })
  userId?: string | null;
}
