import type { ApiError } from '../../api/api-error';
import { createAppAsyncThunk } from '../../app/create-app-thunk';

export interface User {
  id: number;
  name: string;
}

// TODO: fetch resolves for 4xx/5xx too. Turn such a response into an ApiError:
//       { status: response.status, message: body.message from JSON, or response.statusText if the body is not JSON }
async function toApiError(response: Response): Promise<ApiError> {
  return { status: response.status, message: 'Request failed' };
}

export const fetchUsers = createAppAsyncThunk('users/fetch', async () => {
  // TODO: check response.ok and reject with rejectWithValue(await toApiError(response))
  const response = await fetch('/api/users');
  return (await response.json()) as User[];
});

export const addUser = createAppAsyncThunk('users/add', async (name: string) => {
  // TODO: trim the name; a blank name is rejected with { status: 0, message: 'Name is required' } without a request.
  // TODO: send JSON with the 'Content-Type: application/json' header, check response.ok.
  const response = await fetch('/api/users', { method: 'POST', body: JSON.stringify({ name }) });
  return (await response.json()) as User;
});

export const deleteUser = createAppAsyncThunk('users/delete', async (id: number) => {
  // TODO: check response.ok
  await fetch(`/api/users/${id}`, { method: 'DELETE' });
  return id;
});

