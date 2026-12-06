import { useAppStore } from '../store/app-store';

// Plain functions, not components: read the store with getState() at call time, never with hooks.
export function authHeaders(): Record<string, string> {
  const { token } = useAppStore.getState();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function handleUnauthorized(status: number): void {
  if (status === 401) {
    useAppStore.getState().logout();
  }
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(path, {
    ...init,
    headers: { ...(init.headers as Record<string, string> | undefined), ...authHeaders() },
  });
  if (response.status === 401) {
    handleUnauthorized(401);
    throw new Error('Unauthorized');
  }
  return response;
}
