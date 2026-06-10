import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  CreateTaskRequest,
  CreateUserRequest,
  Task,
  UpdateTaskRequest,
  UpdateUserRequest,
  User,
} from '../types/api';

const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const taskManagementApi = createApi({
  reducerPath: 'taskManagementApi',
  baseQuery: fetchBaseQuery({
    baseUrl: apiBaseUrl,
  }),
  tagTypes: ['Users', 'Tasks'],
  endpoints: (builder) => ({
    getUsers: builder.query<User[], void>({
      query: () => '/users',
      providesTags: (result) =>
        result
          ? [
              ...result.map((user) => ({
                type: 'Users' as const,
                id: user.id,
              })),
              { type: 'Users', id: 'LIST' },
            ]
          : [{ type: 'Users', id: 'LIST' }],
    }),
    createUser: builder.mutation<User, CreateUserRequest>({
      query: (body) => ({
        url: '/users',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Users', id: 'LIST' }],
    }),
    updateUser: builder.mutation<User, { id: string; body: UpdateUserRequest }>(
      {
        query: ({ id, body }) => ({
          url: `/users/${id}`,
          method: 'PATCH',
          body,
        }),
        invalidatesTags: (_result, _error, { id }) => [
          { type: 'Users', id },
          { type: 'Users', id: 'LIST' },
        ],
      },
    ),
    deleteUser: builder.mutation<void, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Users', id },
        { type: 'Users', id: 'LIST' },
        { type: 'Tasks', id: 'LIST' },
      ],
    }),
    getTasks: builder.query<Task[], void>({
      query: () => '/tasks',
      providesTags: (result) =>
        result
          ? [
              ...result.map((task) => ({
                type: 'Tasks' as const,
                id: task.id,
              })),
              { type: 'Tasks', id: 'LIST' },
            ]
          : [{ type: 'Tasks', id: 'LIST' }],
    }),
    getUserTasks: builder.query<Task[], string>({
      query: (userId) => `/users/${userId}/tasks`,
      providesTags: (_result, _error, userId) => [
        { type: 'Tasks', id: `USER-${userId}` },
      ],
    }),
    createTask: builder.mutation<Task, CreateTaskRequest>({
      query: (body) => ({
        url: '/tasks',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Tasks', id: 'LIST' }],
    }),
    updateTask: builder.mutation<Task, { id: string; body: UpdateTaskRequest }>(
      {
        query: ({ id, body }) => ({
          url: `/tasks/${id}`,
          method: 'PATCH',
          body,
        }),
        invalidatesTags: (_result, _error, { id }) => [
          { type: 'Tasks', id },
          { type: 'Tasks', id: 'LIST' },
        ],
      },
    ),
    deleteTask: builder.mutation<void, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Tasks', id },
        { type: 'Tasks', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useCreateTaskMutation,
  useCreateUserMutation,
  useDeleteTaskMutation,
  useDeleteUserMutation,
  useGetTasksQuery,
  useGetUserTasksQuery,
  useGetUsersQuery,
  useUpdateTaskMutation,
  useUpdateUserMutation,
} = taskManagementApi;
