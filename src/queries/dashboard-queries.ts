import { useQuery } from '@tanstack/react-query';

import { dashboardApi, dashboardKeys } from '../api/dashboard';

// TODO: give every query its own policy. Override the app defaults only where a query really differs.

// Rates: stale right away; refreshed when the user comes back to the tab and when the network comes back.
export function useRates() {
  return useQuery({
    queryKey: dashboardKeys.rates,
    queryFn: dashboardApi.rates,
  });
}

// Profile: never stale by time. Only an explicit invalidation refreshes it.
export function useProfile() {
  return useQuery({
    queryKey: dashboardKeys.profile,
    queryFn: dashboardApi.profile,
  });
}

// News: the app defaults.
export function useNews() {
  return useQuery({
    queryKey: dashboardKeys.news,
    queryFn: dashboardApi.news,
  });
}

// Report: heavy. Generated when the panel opens, dropped from the cache as soon as it closes.
export function useReport() {
  return useQuery({
    queryKey: dashboardKeys.report,
    queryFn: dashboardApi.report,
  });
}
