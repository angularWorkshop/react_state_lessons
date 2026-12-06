import type { ReactElement } from 'react';

import { trackRender } from '../render-tracker';

const SESSIONS = [
  { time: '10:00', title: 'Keynote: state in 2026' },
  { time: '11:30', title: 'Derived state in practice' },
  { time: '14:00', title: 'Forms without pain' },
  { time: '16:00', title: 'Server state and caches' },
];

// Imagine this list is long and expensive to render.
export function SessionList(): ReactElement {
  trackRender('SessionList');

  return (
    <section aria-label="Agenda" className="card">
      <h2>Agenda</h2>
      <ul>
        {SESSIONS.map((session) => (
          <li key={session.time}>
            {session.time} — {session.title}
          </li>
        ))}
      </ul>
    </section>
  );
}
