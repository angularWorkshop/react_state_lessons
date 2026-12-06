import { useState, type ReactElement } from 'react';

import { useGetUnreadCountQuery } from '../services/feed-api';

export const UNREAD_POLL_MS = 5000;

// TODO: the counter is loaded once and never updated. Poll it every UNREAD_POLL_MS ms
// while "Live updates" is on. Turning it off must keep the last value on screen.

export function UnreadBadge(): ReactElement {
  const [live, setLive] = useState(true);
  const { data: count } = useGetUnreadCountQuery();

  return (
    <div className="row">
      <span>Unread: {count ?? '…'}</span>
      <label>
        <input type="checkbox" checked={live} onChange={(event) => setLive(event.target.checked)} />
        Live updates
      </label>
    </div>
  );
}
