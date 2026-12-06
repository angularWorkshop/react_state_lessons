import { QueryClient } from '@tanstack/react-query';

// TODO: app-wide defaults for every query of the dashboard:
//   - data is fresh for 10 seconds;
//   - unused data stays in the cache for 5 minutes;
//   - switching browser tabs does not refetch anything by default.
export function createQueryClient(): QueryClient {
  return new QueryClient();
}
