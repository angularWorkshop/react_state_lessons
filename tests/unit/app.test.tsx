import { fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { makeStore } from '../../src/app/store';
import { SERVER_SNAPSHOT } from '../../src/features/tickets/fixtures';
import {
  selectAllTickets,
  selectOpenCount,
  selectTicketById,
  selectTicketIds,
  selectTicketTotal,
  selectVisibleTickets,
} from '../../src/features/tickets/tickets-selectors';
import {
  priorityRaised,
  statusFilterChanged,
  ticketAdded,
  ticketClosed,
  ticketReplaced,
  ticketsRefreshed,
  type Ticket,
} from '../../src/features/tickets/tickets-slice';

type Store = ReturnType<typeof makeStore>;

const ids = (store: Store) => selectTicketIds(store.getState());
const priorities = (store: Store) => selectAllTickets(store.getState()).map((ticket) => ticket.priority);
const isNonIncreasing = (values: number[]) => values.every((value, index) => index === 0 || values[index - 1]! >= value);

function rowTitles(): string[] {
  const list = screen.getByRole('list', { name: 'Tickets' });
  return within(list)
    .getAllByRole('listitem')
    .map((row) => row.children[1]!.textContent ?? '');
}

afterEach(() => {
  vi.useRealTimers();
});

describe('T16.2 — sortComparer', () => {
  it('keeps the most urgent ticket first', () => {
    const store = makeStore();

    expect(ids(store)[0]).toBe('t-pay');
    expect(ids(store).at(-1)).toBe('t-typo');
    expect(isNonIncreasing(priorities(store))).toBe(true);
  });

  it('puts the older ticket first when priorities are equal', () => {
    const store = makeStore();

    expect(ids(store)).toEqual(['t-pay', 't-export', 't-login', 't-typo']);
  });

  it('ticketAdded stamps createdAt in prepare and inserts the ticket at its sorted place', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T10:00:00Z'));
    const store = makeStore();

    const action = ticketAdded('  Dark mode flickers ', 2);
    store.dispatch(action);

    expect(action.payload).toMatchObject({ title: 'Dark mode flickers', priority: 2, status: 'open', createdAt: '2026-12-01T10:00:00.000Z' });
    const position = ids(store).indexOf(action.payload.id);
    expect(position).toBeGreaterThan(ids(store).indexOf('t-pay'));
    expect(position).toBeLessThan(ids(store).indexOf('t-typo'));
  });
});

describe('T16.2 — updates keep the order', () => {
  it('priorityRaised re-sorts the ids and stops at priority 3', () => {
    const store = makeStore();
    store.dispatch(priorityRaised('t-typo'));
    store.dispatch(priorityRaised('t-typo'));

    expect(selectTicketById(store.getState(), 't-typo')!.priority).toBe(3);
    expect(isNonIncreasing(priorities(store))).toBe(true);

    const before = store.getState();
    store.dispatch(priorityRaised('t-typo'));
    store.dispatch(priorityRaised('missing'));
    expect(store.getState()).toBe(before);
  });

  it('ticketsRefreshed replaces the whole collection with the server list', () => {
    const store = makeStore();
    store.dispatch(ticketsRefreshed(SERVER_SNAPSHOT));

    expect(ids(store)).toEqual(['t-pay', 't-export', 't-cache']);
    expect(selectTicketById(store.getState(), 't-pay')!.status).toBe('closed');
    expect(selectTicketById(store.getState(), 't-export')!.title).toBe('CSV export times out');
    expect(selectTicketById(store.getState(), 't-login')).toBeUndefined();
  });

  it('ticketReplaced replaces the ticket completely, fields missing on the server disappear', () => {
    const store = makeStore();
    const fromServer: Ticket = {
      id: 't-pay',
      title: 'Payments are degraded',
      priority: 3,
      createdAt: '2026-11-03T07:30:00.000Z',
      status: 'open',
    };

    store.dispatch(ticketReplaced(fromServer));

    expect(selectTicketById(store.getState(), 't-pay')).toEqual(fromServer);
    expect(selectTicketTotal(store.getState())).toBe(4);
  });

  it('ticketClosed changes the status only and ignores unknown ids', () => {
    const store = makeStore();
    store.dispatch(ticketClosed('t-login'));

    expect(selectTicketById(store.getState(), 't-login')).toMatchObject({ status: 'closed', assignee: 'Anna' });
    expect(selectOpenCount(store.getState())).toBe(3);

    const before = store.getState();
    store.dispatch(ticketClosed('missing'));
    expect(store.getState()).toBe(before);
  });
});

describe('T16.2 — selectors', () => {
  it('selectVisibleTickets follows the sorted order, not the insertion order', () => {
    const store = makeStore();
    const visible = selectVisibleTickets(store.getState());

    expect(visible[0]!.id).toBe('t-pay');
    expect(visible.at(-1)!.id).toBe('t-typo');
    expect(isNonIncreasing(visible.map((ticket) => ticket.priority))).toBe(true);
  });

  it('selectVisibleTickets applies the status filter and is memoized', () => {
    const store = makeStore();
    store.dispatch(ticketClosed('t-export'));
    store.dispatch(statusFilterChanged('closed'));
    const state = store.getState();

    expect(selectVisibleTickets(state).map((ticket) => ticket.id)).toEqual(['t-export']);
    expect(selectVisibleTickets(state)).toBe(selectVisibleTickets(state));
  });
});

describe('T16.2 — UI', () => {
  it('raising a ticket moves it up the list', () => {
    render(<App />);
    expect(rowTitles().at(-1)).toBe('Typo on pricing page');

    fireEvent.click(screen.getByRole('button', { name: 'Raise Typo on pricing page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Raise Typo on pricing page' }));

    expect(rowTitles().indexOf('Typo on pricing page')).toBeLessThan(2);
    expect(screen.getByRole('button', { name: 'Raise Typo on pricing page' })).toBeDisabled();
  });

  it('Refresh shows the server list and Close hides a ticket from the open view', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(rowTitles()).toEqual(['CSV export times out', 'Cache headers missing']);
    expect(screen.getByTestId('open-count')).toHaveTextContent('Open: 2');

    fireEvent.click(screen.getByRole('button', { name: 'Close Cache headers missing' }));
    expect(rowTitles()).toEqual(['CSV export times out']);

    fireEvent.click(screen.getByRole('button', { name: 'all' }));
    expect(rowTitles()).toEqual(['Payments are down', 'CSV export times out', 'Cache headers missing']);
  });
});
