import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_URL, type Task } from '../server/tasks-backend';

// TODO: everything works, but every mutation refetches every task query on the screen.
// Give each cached row its own tag ({ type: 'Task', id }) and the list a 'LIST' tag,
// then let each mutation invalidate only what it really changed.

export const tasksApi = createApi({
  reducerPath: 'tasksApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  tagTypes: ['Task'],
  endpoints: (build) => ({
    getTasks: build.query<Task[], void>({
      query: () => 'tasks',
      providesTags: ['Task'],
    }),
    getTask: build.query<Task, number>({
      query: (id) => `tasks/${id}`,
      providesTags: ['Task'],
    }),
    addTask: build.mutation<Task, string>({
      query: (title) => ({ url: 'tasks', method: 'POST', body: { title } }),
      invalidatesTags: ['Task'],
    }),
    updateTask: build.mutation<Task, Pick<Task, 'id'> & Partial<Omit<Task, 'id'>>>({
      query: ({ id, ...patch }) => ({ url: `tasks/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: ['Task'],
    }),
    deleteTask: build.mutation<void, number>({
      query: (id) => ({ url: `tasks/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Task'],
    }),
  }),
});

export const { useGetTasksQuery, useGetTaskQuery, useAddTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation } =
  tasksApi;
