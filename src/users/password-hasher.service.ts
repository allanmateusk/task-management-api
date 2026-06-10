import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';

export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');

export interface PasswordHasher {
  hash(password: string): string;
}

@Injectable()
export class Sha256PasswordHasher implements PasswordHasher {
  hash(password: string): string {
    return createHash('sha256').update(password).digest('hex');
  }
}
