import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { saveRetried, selectSaveError, selectSaveStatus } from './autosave-slice';

const LABELS = {
  idle: 'No changes',
  saving: 'Saving…',
  saved: 'Saved',
} as const;

export function SaveStatus(): ReactElement {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectSaveStatus);
  const error = useAppSelector(selectSaveError);

  if (status === 'error') {
    return (
      <div className="row">
        <p role="status" className="error">
          Save failed: {error}
        </p>
        <button type="button" onClick={() => dispatch(saveRetried())}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="row">
      <p role="status" className="muted">
        {LABELS[status]}
      </p>
    </div>
  );
}
