import type { ReactElement } from 'react';

import { useEditorStore } from '../store/editor-store';

// TODO: the cursor changes on every mouse move, and this hook re-renders the badge every time.
// Make it a transient update: keep a ref to the <output>, write the text from the store on mount
// and from a store subscription afterwards, unsubscribe on unmount. The component must not re-render.
export function CursorBadge(): ReactElement {
  const cursor = useEditorStore((state) => state.cursor);

  return (
    <output className="muted" data-testid="cursor">
      x: {cursor.x}, y: {cursor.y}
    </output>
  );
}
