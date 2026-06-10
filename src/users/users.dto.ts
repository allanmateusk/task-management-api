import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    example: 'allan',
    maxLength: 256,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  username: string;

  @ApiProperty({
    example: 'allan@example.com',
    maxLength: 256,
  })
  @IsEmail()
  @MaxLength(256)
  email: string;

  @ApiProperty({
    example: '123456',
    minLength: 6,
    maxLength: 128,
  })
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password: string;
}

export class UpdateUserDto {
  @ApiPropertyOptional({
    example: 'allan',
    maxLength: 256,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  username?: string;

  @ApiPropertyOptional({
    example: 'allan@example.com',
    maxLength: 256,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(256)
  email?: string;

  @ApiPropertyOptional({
    example: '123456',
    minLength: 6,
    maxLength: 128,
  })
  @IsOptional()
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  password?: string;
}

export class UserResponseDto {
  @ApiProperty({
    example: '8f4f85f3-6c8d-4f7e-9a8c-7ceec4105b2f',
    format: 'uuid',
  })
  id: string;

  @ApiProperty({
    example: 'allan',
  })
  username: string;

  @ApiProperty({
    example: 'allan@example.com',
  })
  email: string;
}
