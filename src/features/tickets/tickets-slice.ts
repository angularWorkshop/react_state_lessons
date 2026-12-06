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

// Most urgent first; among equal priorities the older ticket first; the id makes the order total.
export function compareTickets(a: Ticket, b: Ticket): number {
  return b.priority - a.priority || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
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
      // Through the adapter: it re-sorts ids. A direct `ticket.priority += 1` would leave ids in the old order.
      ticketsAdapter.updateOne(state, { id: ticket.id, changes: { priority: (ticket.priority + 1) as Priority } });
    },
    ticketClosed(state, action: PayloadAction<string>) {
      ticketsAdapter.updateOne(state, { id: action.payload, changes: { status: 'closed' } });
    },
    // The server sends the complete list: whatever is missing was deleted.
    ticketsRefreshed: ticketsAdapter.setAll,
    // The server sends a complete ticket: fields it omits must disappear, so no merge.
    ticketReplaced: ticketsAdapter.setOne,
    statusFilterChanged(state, action: PayloadAction<StatusFilter>) {
      state.statusFilter = action.payload;
    },
  },
});

export const { ticketAdded, priorityRaised, ticketClosed, ticketsRefreshed, ticketReplaced, statusFilterChanged } =
  ticketsSlice.actions;
