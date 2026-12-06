import { focusManager, onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';

import { callsTo, dashboardKeys, resetCalls } from '../../src/api/dashboard';
import { Dashboard } from '../../src/components/dashboard';
import { RatesWidget } from '../../src/components/rates-widget';
import { NewsWidget, ProfileWidget, ReportPanel } from '../../src/components/widgets';
import { createQueryClient } from '../../src/query-client';

let queryClient: QueryClient;
const START = new Date('2026-01-01T10:00:00Z').getTime();

beforeEach(() => {
  resetCalls();
  // Only Date is faked: staleness is computed from Date.now(), while real timers keep the API and React working.
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(START);
  queryClient = createQueryClient();
  // The app's defaults stay as they are; tests only switch retries off.
  queryClient.setDefaultOptions({ queries: { ...queryClient.getDefaultOptions().queries, retry: false } });
});

afterEach(() => {
  cleanup();
  queryClient.clear();
  focusManager.setFocused(undefined);
  onlineManager.setOnline(true);
  vi.useRealTimers();
});

function mount(ui: ReactElement) {
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

const later = (ms: number) => vi.setSystemTime(START + ms);

function refocusWindow() {
  act(() => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
  });
}

function reconnect() {
  act(() => {
    onlineManager.setOnline(false);
    onlineManager.setOnline(true);
  });
}

// Lets any refetch that is going to start actually start and finish.
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));

describe('createQueryClient', () => {
  it('sets app-wide defaults: 10 s fresh, 5 min in cache, no refetch on window focus', () => {
    const defaults = createQueryClient().getDefaultOptions().queries;

    expect(defaults?.staleTime).toBe(10_000);
    expect(defaults?.gcTime).toBe(5 * 60_000);
    expect(defaults?.refetchOnWindowFocus).toBe(false);
  });
});

describe('News: the defaults', () => {
  it('serves a remount within 10 seconds from the cache and refetches a stale one in the background', async () => {
    const first = mount(<NewsWidget />);
    await screen.findByText('Markets open higher');
    first.unmount();

    later(5_000);
    const second = mount(<NewsWidget />);
    expect(screen.queryByText('Loading news…')).not.toBeInTheDocument();
    expect(screen.getByText('Markets open higher')).toBeInTheDocument();
    await settle();
    expect(callsTo('news')).toBe(1);
    second.unmount();

    later(11_000);
    mount(<NewsWidget />);
    expect(screen.getByText('Markets open higher')).toBeInTheDocument();
    await waitFor(() => expect(callsTo('news')).toBe(2));
  });

  it('does not refetch on window focus, even when stale', async () => {
    mount(<NewsWidget />);
    await screen.findByText('Markets open higher');

    later(60_000);
    refocusWindow();
    await settle();

    expect(callsTo('news')).toBe(1);
  });
});

describe('Rates: always fresh', () => {
  it('refetches on window focus and keeps the old numbers with "Refreshing…"', async () => {
    mount(<RatesWidget />);
    await screen.findByText('USD 91 · EUR 101');

    refocusWindow();

    expect(await screen.findByText('Refreshing…')).toBeInTheDocument();
    expect(screen.getByText('USD 91 · EUR 101')).toBeInTheDocument();
    expect(screen.queryByText('Loading rates…')).not.toBeInTheDocument();
    expect(await screen.findByText('USD 92 · EUR 102')).toBeInTheDocument();
    expect(callsTo('rates')).toBe(2);
  });

  it('refetches when the network comes back', async () => {
    mount(<RatesWidget />);
    await screen.findByText('USD 91 · EUR 101');

    reconnect();

    expect(await screen.findByText('USD 92 · EUR 102')).toBeInTheDocument();
  });

  it('waits for the network instead of failing when mounted offline', async () => {
    act(() => onlineManager.setOnline(false));
    mount(<RatesWidget />);

    expect(await screen.findByText('Waiting for network…')).toBeInTheDocument();
    expect(screen.queryByText('Loading rates…')).not.toBeInTheDocument();
    expect(callsTo('rates')).toBe(0);

    act(() => onlineManager.setOnline(true));

    expect(await screen.findByText('USD 91 · EUR 101')).toBeInTheDocument();
    expect(screen.queryByText('Waiting for network…')).not.toBeInTheDocument();
  });
});

describe('Profile: never stale by time', () => {
  it('is not refetched on remount, focus or reconnect, even an hour later', async () => {
    const first = mount(<ProfileWidget />);
    await screen.findByText('Anna Petrova, Analyst');
    first.unmount();

    later(60 * 60_000);
    mount(<ProfileWidget />);
    refocusWindow();
    reconnect();
    await settle();

    expect(screen.getByText('Anna Petrova, Analyst')).toBeInTheDocument();
    expect(callsTo('profile')).toBe(1);
  });

  it('is still refetched by an explicit invalidation', async () => {
    mount(<ProfileWidget />);
    await screen.findByText('Anna Petrova, Analyst');

    await act(() => queryClient.invalidateQueries({ queryKey: dashboardKeys.profile }));

    expect(callsTo('profile')).toBe(2);
  });
});

describe('Report: gcTime 0', () => {
  it('is removed from the cache as soon as the panel closes and generated again on reopen', async () => {
    mount(<Dashboard />);
    fireEvent.click(screen.getByRole('button', { name: 'Open report' }));
    await screen.findByText('1200 rows, run #1');

    fireEvent.click(screen.getByRole('button', { name: 'Close report' }));
    await waitFor(() => expect(queryClient.getQueryCache().find({ queryKey: dashboardKeys.report })).toBeUndefined());

    fireEvent.click(screen.getByRole('button', { name: 'Open report' }));
    expect(screen.getByText('Loading report…')).toBeInTheDocument();
    expect(await screen.findByText('1200 rows, run #2')).toBeInTheDocument();
  });

  it('news is kept in the cache after its widget is hidden', async () => {
    mount(<Dashboard />);
    await screen.findByText('Markets open higher');

    fireEvent.click(screen.getByRole('button', { name: 'Hide news' }));
    await settle();

    expect(queryClient.getQueryData(dashboardKeys.news)).toEqual(['Markets open higher', 'New office in Kazan']);
    fireEvent.click(screen.getByRole('button', { name: 'Show news' }));
    expect(screen.getByText('Markets open higher')).toBeInTheDocument();
  });
});

describe('Dashboard', () => {
  it('a window focus refreshes only the rates', async () => {
    mount(<Dashboard />);
    await screen.findByText('USD 91 · EUR 101');
    await screen.findByText('Markets open higher');
    await screen.findByText('Anna Petrova, Analyst');

    later(60_000);
    refocusWindow();
    await screen.findByText('USD 92 · EUR 102');
    await settle();

    expect([callsTo('rates'), callsTo('news'), callsTo('profile')]).toEqual([2, 1, 1]);
  });
});
