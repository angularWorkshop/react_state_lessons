import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../../app/store';
import { ticketsAdapter } from './tickets-slice';

export const {
  selectAll: selectAllTickets,
  selectById: selectTicketById,
  selectIds: selectTicketIds,
  selectEntities: selectTicketEntities,
  selectTotal: selectTicketTotal,
} = ticketsAdapter.getSelectors((state: RootState) => state.tickets);

export const selectStatusFilter = (state: RootState) => state.tickets.statusFilter;

// selectAll follows the sorted ids. Object.values(entities) would follow insertion order instead.
export const selectVisibleTickets = createSelector([selectAllTickets, selectStatusFilter], (tickets, filter) =>
  filter === 'all' ? tickets : tickets.filter((ticket) => ticket.status === filter),
);

export const selectOpenCount = createSelector(
  [selectAllTickets],
  (tickets) => tickets.filter((ticket) => ticket.status === 'open').length,
);
