import type { Tool } from './editor-store';

// TODO: actions outside the store. Plain functions over useEditorStore.getState() / setState().
// None of them may call setState when the value would stay the same.

export function setTool(_tool: Tool): void {
  // TODO
}

export function zoomIn(): void {
  // TODO: + ZOOM_STEP, never above ZOOM_MAX
}

export function zoomOut(): void {
  // TODO: - ZOOM_STEP, never below ZOOM_MIN
}

export function resetZoom(): void {
  // TODO: back to 1
}

export function moveCursor(_x: number, _y: number): void {
  // TODO: round both coordinates and store them as a new `cursor` object
}
