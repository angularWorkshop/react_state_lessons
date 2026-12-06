import type { ReactElement } from 'react';

// TODO: read past.length and future.length of state.shapes and render:
//  - "Undo" (disabled when past is empty), "Redo" (disabled when future is empty),
//    "Clear history" (disabled when both are empty), and the text "History: N back, M forward";
//  - Ctrl+Z (or Cmd+Z) dispatches undo(), Ctrl+Shift+Z dispatches redo(); a keydown listener on window,
//    removed when the component unmounts.
export function HistoryControls(): ReactElement {
  return (
    <div className="row">
      <button type="button" disabled>
        Undo
      </button>
      <button type="button" disabled>
        Redo
      </button>
      <button type="button" disabled>
        Clear history
      </button>
    </div>
  );
}
