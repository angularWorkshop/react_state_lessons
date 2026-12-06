// TODO: something in these selectors does not respect the order the adapter keeps. Find it and fix it.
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

export const selectVisibleTickets = createSelector([selectTicketEntities, selectStatusFilter], (entities, filter) =>
  Object.values(entities).filter((ticket) => filter === 'all' || ticket.status === filter),
);

export const selectOpenCount = createSelector(
  [selectAllTickets],
  (tickets) => tickets.filter((ticket) => ticket.status === 'open').length,
);
