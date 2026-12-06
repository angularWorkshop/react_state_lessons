import { create } from 'zustand';

export type Tool = 'select' | 'brush' | 'eraser';

export interface Point {
  x: number;
  y: number;
}

export interface EditorState {
  tool: Tool;
  zoom: number;
  cursor: Point;
}

export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 4;
export const ZOOM_STEP = 0.25;

// State only. The actions live in editor-actions.ts as plain functions:
// they are called from components, hotkeys and tests alike.
export const useEditorStore = create<EditorState>()(() => ({
  tool: 'select',
  zoom: 1,
  cursor: { x: 0, y: 0 },
}));
