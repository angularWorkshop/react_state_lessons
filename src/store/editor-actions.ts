import { useEditorStore, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP, type Tool } from './editor-store';

// Actions outside the store: plain functions over getState / setState.
// Each one skips setState when nothing changes, so subscribers are not woken up for nothing.

export function setTool(tool: Tool): void {
  if (useEditorStore.getState().tool === tool) return;
  useEditorStore.setState({ tool });
}

function setZoom(next: number): void {
  const zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
  if (useEditorStore.getState().zoom === zoom) return;
  useEditorStore.setState({ zoom });
}

export function zoomIn(): void {
  setZoom(useEditorStore.getState().zoom + ZOOM_STEP);
}

export function zoomOut(): void {
  setZoom(useEditorStore.getState().zoom - ZOOM_STEP);
}

export function resetZoom(): void {
  setZoom(1);
}

export function moveCursor(x: number, y: number): void {
  const next = { x: Math.round(x), y: Math.round(y) };
  const { cursor } = useEditorStore.getState();
  if (cursor.x === next.x && cursor.y === next.y) return;
  useEditorStore.setState({ cursor: next });
}
