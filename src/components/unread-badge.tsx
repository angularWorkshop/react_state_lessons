import { useState, type ReactElement } from 'react';

import { useGetUnreadCountQuery } from '../services/feed-api';

export const UNREAD_POLL_MS = 5000;

export function UnreadBadge(): ReactElement {
  const [live, setLive] = useState(true);
  // pollingInterval 0 turns polling off without dropping the cached value (skip would drop it).
  const { data: count } = useGetUnreadCountQuery(undefined, { pollingInterval: live ? UNREAD_POLL_MS : 0 });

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
