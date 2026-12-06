import { useLayoutEffect, useRef, type ReactElement } from 'react';

import { useEditorStore, type Point } from '../store/editor-store';

const format = (point: Point) => `x: ${point.x}, y: ${point.y}`;

// Transient updates: the cursor changes on every mouse move, so the badge does not subscribe through
// the hook. It writes to the DOM node directly and never re-renders.
export function CursorBadge(): ReactElement {
  const ref = useRef<HTMLOutputElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.textContent = format(useEditorStore.getState().cursor);
    return useEditorStore.subscribe((state, prev) => {
      if (state.cursor !== prev.cursor) node.textContent = format(state.cursor);
    });
  }, []);

  // No children: React never touches the text, only the subscription does.
  return <output ref={ref} className="muted" data-testid="cursor" />;
}
