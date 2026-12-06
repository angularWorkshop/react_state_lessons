import type { ReactElement } from 'react';

import { countRender } from '../debug/render-counter';
import { useInboxActions, useTheme } from '../state/app-state';

// Static: reads no context at all.
export function Sidebar(): ReactElement {
  countRender('Sidebar');

  return (
    <nav aria-label="Sections">
      <ul>
        <li>People</li>
        <li>Teams</li>
        <li>Settings</li>
      </ul>
    </nav>
  );
}

// Stands in for a WebSocket: only sends messages, never reads the inbox.
export function InboxSimulator(): ReactElement {
  countRender('InboxSimulator');
  const { pushMessage } = useInboxActions();

  return (
    <button type="button" onClick={pushMessage}>
      Simulate message
    </button>
  );
}

export function Footer(): ReactElement {
  countRender('Footer');
  const { theme } = useTheme();

  return <footer className="muted">Theme: {theme}</footer>;
}
