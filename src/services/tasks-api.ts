import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type Task } from '../server/tasks-backend';

const LIST = { type: 'Task', id: 'LIST' } as const;

export const tasksApi = createApi({
  reducerPath: 'tasksApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  tagTypes: ['Task'],
  endpoints: (build) => ({
    getTasks: build.query<Task[], void>({
      query: () => 'tasks',
      // Every row by id plus the list itself. LIST is provided even after an error,
      // so creating a task retries a list that failed to load.
      providesTags: (result) => (result ? [...result.map(({ id }) => ({ type: 'Task' as const, id })), LIST] : [LIST]),
    }),
    getTask: build.query<Task, number>({
      query: (id) => `tasks/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Task', id }],
    }),
    addTask: build.mutation<Task, string>({
      query: (title) => ({ url: 'tasks', method: 'POST', body: { title } }),
      // A new row cannot be in any detail view yet: only the list is stale.
      invalidatesTags: [LIST],
    }),
    updateTask: build.mutation<Task, Pick<Task, 'id'> & Partial<Omit<Task, 'id'>>>({
      query: ({ id, ...patch }) => ({ url: `tasks/${id}`, method: 'PATCH', body: patch }),
      // The list provides every row id, so it is refetched as well.
      invalidatesTags: (_result, error, { id }) => (error ? [] : [{ type: 'Task', id }]),
    }),
    deleteTask: build.mutation<void, number>({
      query: (id) => ({ url: `tasks/${id}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Task', id }],
    }),
  }),
});

export const { useGetTasksQuery, useGetTaskQuery, useAddTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation } =
  tasksApi;
