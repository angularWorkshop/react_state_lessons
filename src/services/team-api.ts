import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';

import { API_URL, type MembersResponse } from '../server/team-backend';

export interface Member {
  id: number;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  active: boolean;
}

/** One error shape for the whole UI, whatever went wrong on the wire. */
export interface ApiError {
  status: number | 'network';
  message: string;
}

export function toMembers(response: MembersResponse): Member[] {
  return response.data
    .filter((row) => row.deleted_at === null)
    .map((row) => ({ id: row.id, name: row.full_name.trim(), role: row.role, active: row.is_active }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function toApiError(error: FetchBaseQueryError): ApiError {
  if (typeof error.status === 'number') {
    const body = error.data as { error?: { message?: string } } | null | undefined;
    return { status: error.status, message: body?.error?.message ?? `Request failed (${error.status})` };
  }
  if (error.status === 'PARSING_ERROR') {
    return { status: error.originalStatus, message: `Request failed (${error.originalStatus})` };
  }
  return { status: 'network', message: 'Network error' };
}

export const teamApi = createApi({
  reducerPath: 'teamApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  endpoints: (build) => ({
    getMembers: build.query<Member[], void>({
      query: () => 'members',
      transformResponse: toMembers,
      transformErrorResponse: toApiError,
    }),
  }),
});

export const { useGetMembersQuery } = teamApi;
