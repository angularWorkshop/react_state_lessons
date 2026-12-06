import { useQuery } from '@tanstack/react-query';

import { dashboardApi, dashboardKeys } from '../api/dashboard';

// Rates are stale right away and must be refreshed whenever the user comes back
// to the tab or the network comes back.
export function useRates() {
  return useQuery({
    queryKey: dashboardKeys.rates,
    queryFn: dashboardApi.rates,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

// The profile does not change by itself. Only an explicit invalidation refreshes it.
export function useProfile() {
  return useQuery({
    queryKey: dashboardKeys.profile,
    queryFn: dashboardApi.profile,
    staleTime: Infinity,
  });
}

// News follows the app defaults.
export function useNews() {
  return useQuery({
    queryKey: dashboardKeys.news,
    queryFn: dashboardApi.news,
  });
}

// A heavy report: generate it when the panel opens, drop it as soon as the panel closes.
export function useReport() {
  return useQuery({
    queryKey: dashboardKeys.report,
    queryFn: dashboardApi.report,
    gcTime: 0,
  });
}
