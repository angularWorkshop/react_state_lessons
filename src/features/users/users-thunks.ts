import type { ApiError } from '../../api/api-error';
import { createAppAsyncThunk } from '../../app/create-app-thunk';

export interface User {
  id: number;
  name: string;
}

// fetch resolves for 4xx/5xx too. Turn such a response into a typed ApiError.
async function toApiError(response: Response): Promise<ApiError> {
  let message = response.statusText || `HTTP ${response.status}`;
  try {
    const body: unknown = await response.json();
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
      message = body.message;
    }
  } catch {
    // not JSON: keep the status text
  }
  return { status: response.status, message };
}

export const fetchUsers = createAppAsyncThunk('users/fetch', async (_: void, { rejectWithValue }) => {
  // A network failure throws here: the thunk is rejected with action.error.message and no payload.
  const response = await fetch('/api/users');
  if (!response.ok) return rejectWithValue(await toApiError(response));
  return (await response.json()) as User[];
});

export const addUser = createAppAsyncThunk('users/add', async (name: string, { rejectWithValue }) => {
  const trimmed = name.trim();
  if (!trimmed) return rejectWithValue({ status: 0, message: 'Name is required' });

  const response = await fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: trimmed }),
  });
  if (!response.ok) return rejectWithValue(await toApiError(response));
  return (await response.json()) as User;
});

export const deleteUser = createAppAsyncThunk('users/delete', async (id: number, { rejectWithValue }) => {
  const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
  if (!response.ok) return rejectWithValue(await toApiError(response));
  return id;
});
