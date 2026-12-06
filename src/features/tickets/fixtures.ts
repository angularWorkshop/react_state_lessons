import type { Ticket } from './tickets-slice';

export const INITIAL_TICKETS: Ticket[] = [
  { id: 't-login', title: 'Login fails on Safari', priority: 2, createdAt: '2026-11-02T09:00:00.000Z', status: 'open', assignee: 'Anna' },
  { id: 't-typo', title: 'Typo on pricing page', priority: 1, createdAt: '2026-11-01T08:00:00.000Z', status: 'open' },
  { id: 't-pay', title: 'Payments are down', priority: 3, createdAt: '2026-11-03T07:30:00.000Z', status: 'open', assignee: 'Oleg' },
  { id: 't-export', title: 'CSV export is slow', priority: 2, createdAt: '2026-11-01T12:00:00.000Z', status: 'open' },
];

// What the server returns on "Refresh": one ticket closed, one renamed, one new, two deleted.
export const SERVER_SNAPSHOT: Ticket[] = [
  { id: 't-cache', title: 'Cache headers missing', priority: 1, createdAt: '2026-11-05T10:00:00.000Z', status: 'open' },
  { id: 't-pay', title: 'Payments are down', priority: 3, createdAt: '2026-11-03T07:30:00.000Z', status: 'closed', assignee: 'Oleg' },
  { id: 't-export', title: 'CSV export times out', priority: 2, createdAt: '2026-11-01T12:00:00.000Z', status: 'open' },
];
