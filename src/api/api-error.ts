// The error shape every thunk of the app rejects with (via rejectWithValue).
export interface ApiError {
  status: number;
  message: string;
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'status' in value && 'message' in value;
}
