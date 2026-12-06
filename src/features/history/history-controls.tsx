import { useEffect, type ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import type { RootState } from '../../app/store';
import { historyCleared, redo, undo } from './undoable';

const selectPastCount = (state: RootState) => state.shapes.past.length;
const selectFutureCount = (state: RootState) => state.shapes.future.length;

export function HistoryControls(): ReactElement {
  const dispatch = useAppDispatch();
  const pastCount = useAppSelector(selectPastCount);
  const futureCount = useAppSelector(selectFutureCount);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return;
      event.preventDefault();
      dispatch(event.shiftKey ? redo() : undo());
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  return (
    <div className="row">
      <button type="button" disabled={pastCount === 0} onClick={() => dispatch(undo())}>
        Undo
      </button>
      <button type="button" disabled={futureCount === 0} onClick={() => dispatch(redo())}>
        Redo
      </button>
      <button type="button" disabled={pastCount === 0 && futureCount === 0} onClick={() => dispatch(historyCleared())}>
        Clear history
      </button>
      <span className="muted">
        History: {pastCount} back, {futureCount} forward
      </span>
    </div>
  );
}
