import { QueryClient } from '@tanstack/react-query';

// App-wide defaults. Individual queries override them only where they really differ.
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Most dashboard data is fine for 10 seconds: remounts within that window cost nothing.
        staleTime: 10_000,
        // Unused data is kept for 5 minutes, so coming back to a widget shows it instantly.
        gcTime: 5 * 60_000,
        // Switching browser tabs should not hit every endpoint at once.
        refetchOnWindowFocus: false,
      },
    },
  });
}
