import type { ReactElement } from 'react';

// TODO: read the status and the error from the store (useAppSelector) and render, inside role="status":
//  - "No changes" (idle), "Saving…" (saving), "Saved" (saved);
//  - "Save failed: <message>" (error) plus a "Retry" button that dispatches saveRetried().
export function SaveStatus(): ReactElement {
  return (
    <div className="row">
      <p role="status" className="muted">
        No changes
      </p>
    </div>
  );
}
