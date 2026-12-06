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

// TODO: the server sends snake_case rows in an envelope, with padded names and soft-deleted rows.
// Turn them into the Member[] the UI expects: see "Правила поведения" in the theory.
export function toMembers(response: MembersResponse): Member[] {
  return response.data.map((row) => ({ id: row.id, name: row.full_name, role: row.role, active: row.is_active }));
}

// TODO: map every FetchBaseQueryError to ApiError and plug this function into the endpoint.
export function toApiError(error: FetchBaseQueryError): ApiError {
  return { status: 'network', message: String(error.status) };
}

export const teamApi = createApi({
  reducerPath: 'teamApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_URL }),
  endpoints: (build) => ({
    getMembers: build.query<Member[], void>({
      query: () => 'members',
      transformResponse: toMembers,
    }),
  }),
});

export const { useGetMembersQuery } = teamApi;
