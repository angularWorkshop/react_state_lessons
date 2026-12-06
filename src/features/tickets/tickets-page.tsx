import { useState, type FormEvent, type ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { SERVER_SNAPSHOT } from './fixtures';
import { selectOpenCount, selectStatusFilter, selectVisibleTickets } from './tickets-selectors';
import {
  priorityRaised,
  statusFilterChanged,
  ticketAdded,
  ticketClosed,
  ticketsRefreshed,
  type Priority,
  type StatusFilter,
} from './tickets-slice';

const FILTERS: StatusFilter[] = ['open', 'closed', 'all'];

export function TicketsPage(): ReactElement {
  const dispatch = useAppDispatch();
  const tickets = useAppSelector(selectVisibleTickets);
  const openCount = useAppSelector(selectOpenCount);
  const filter = useAppSelector(selectStatusFilter);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>(2);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!title.trim()) return;
    dispatch(ticketAdded(title, priority));
    setTitle('');
  }

  return (
    <section>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label="Ticket title" value={title} onChange={(event) => setTitle(event.target.value)} />
        <select aria-label="Priority" value={priority} onChange={(event) => setPriority(Number(event.target.value) as Priority)}>
          <option value={1}>P1</option>
          <option value={2}>P2</option>
          <option value={3}>P3</option>
        </select>
        <button type="submit">Create</button>
        <button type="button" onClick={() => dispatch(ticketsRefreshed(SERVER_SNAPSHOT))}>
          Refresh
        </button>
      </form>

      <div className="row" role="group" aria-label="Status">
        {FILTERS.map((value) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => dispatch(statusFilterChanged(value))}>
            {value}
          </button>
        ))}
        <span data-testid="open-count">Open: {openCount}</span>
      </div>

      <ol aria-label="Tickets">
        {tickets.map((ticket) => (
          <li key={ticket.id} className="row">
            <span>[P{ticket.priority}]</span>
            <span>{ticket.title}</span>
            <span className="muted">{ticket.assignee ?? 'Unassigned'}</span>
            {ticket.status === 'closed' ? (
              <span className="muted">closed</span>
            ) : (
              <>
                <button type="button" aria-label={`Raise ${ticket.title}`} disabled={ticket.priority === 3} onClick={() => dispatch(priorityRaised(ticket.id))}>
                  ↑
                </button>
                <button type="button" aria-label={`Close ${ticket.title}`} onClick={() => dispatch(ticketClosed(ticket.id))}>
                  Close
                </button>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
