export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'DONE';

export type User = {
  id: string;
  username: string;
  email: string;
};

export type Task = {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  expirationDate: string;
  userId?: string | null;
};

export type CreateUserRequest = {
  username: string;
  email: string;
  password: string;
};

export type UpdateUserRequest = Partial<CreateUserRequest>;

export type CreateTaskRequest = {
  title: string;
  description?: string;
  status?: TaskStatus;
  expirationDate: string;
  userId: string;
};

export type UpdateTaskRequest = Partial<CreateTaskRequest>;

export type ApiErrorResponse = {
  status?: number;
  data?: {
    message?: string | string[];
    error?: string;
  };
  error?: string;
};
