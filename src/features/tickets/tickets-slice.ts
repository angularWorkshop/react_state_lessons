// TODO: the support queue looks fine at first glance, but the order of tickets and the data after
//       updates from the server are not always right. Find the bugs in this slice and fix them.
import { createEntityAdapter, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

import { INITIAL_TICKETS } from './fixtures';

export type Priority = 1 | 2 | 3;
export type TicketStatus = 'open' | 'closed';
export type StatusFilter = 'all' | TicketStatus;

export interface Ticket {
  id: string;
  title: string;
  priority: Priority;
  createdAt: string;
  status: TicketStatus;
  assignee?: string;
}

// Most urgent first.
export function compareTickets(a: Ticket, b: Ticket): number {
  return b.priority - a.priority;
}

export const ticketsAdapter = createEntityAdapter<Ticket>({ sortComparer: compareTickets });

const initialState = ticketsAdapter.getInitialState({ statusFilter: 'open' as StatusFilter }, INITIAL_TICKETS);

export const ticketsSlice = createSlice({
  name: 'tickets',
  initialState,
  reducers: {
    ticketAdded: {
      reducer: ticketsAdapter.addOne,
      prepare(title: string, priority: Priority) {
        const ticket: Ticket = { id: nanoid(), title: title.trim(), priority, createdAt: new Date().toISOString(), status: 'open' };
        return { payload: ticket };
      },
    },
    priorityRaised(state, action: PayloadAction<string>) {
      const ticket = state.entities[action.payload];
      if (!ticket || ticket.priority === 3) return;
      ticket.priority = (ticket.priority + 1) as Priority;
    },
    ticketClosed(state, action: PayloadAction<string>) {
      ticketsAdapter.updateOne(state, { id: action.payload, changes: { status: 'closed' } });
    },
    // The server sends the complete list of tickets.
    ticketsRefreshed: ticketsAdapter.addMany,
    // The server sends a complete ticket.
    ticketReplaced: ticketsAdapter.upsertOne,
    statusFilterChanged(state, action: PayloadAction<StatusFilter>) {
      state.statusFilter = action.payload;
    },
  },
});

export const { ticketAdded, priorityRaised, ticketClosed, ticketsRefreshed, ticketReplaced, statusFilterChanged } =
  ticketsSlice.actions;
