import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ShapeKind = 'circle' | 'square';

export interface Shape {
  id: number;
  kind: ShapeKind;
  x: number;
  y: number;
  color: string;
}

export interface ShapesState {
  items: Shape[];
  nextId: number;
  selectedId: number | null;
}

export const COLORS = ['#6366f1', '#f97316', '#10b981'] as const;

export const shapesInitialState: ShapesState = { items: [], nextId: 1, selectedId: null };

// Every reducer returns the same state object when nothing changes: the history relies on that.
export const shapesSlice = createSlice({
  name: 'shapes',
  initialState: shapesInitialState,
  reducers: {
    shapeAdded(state, action: PayloadAction<ShapeKind>) {
      state.items.push({ id: state.nextId, kind: action.payload, x: 0, y: 0, color: COLORS[0] });
      state.selectedId = state.nextId;
      state.nextId += 1;
    },
    shapeMoved(state, action: PayloadAction<{ id: number; dx: number; dy: number }>) {
      const shape = state.items.find((item) => item.id === action.payload.id);
      if (!shape || (action.payload.dx === 0 && action.payload.dy === 0)) return;
      shape.x += action.payload.dx;
      shape.y += action.payload.dy;
    },
    shapeRecolored(state, action: PayloadAction<{ id: number; color: string }>) {
      const shape = state.items.find((item) => item.id === action.payload.id);
      if (!shape || shape.color === action.payload.color) return;
      shape.color = action.payload.color;
    },
    shapeRemoved(state, action: PayloadAction<number>) {
      if (!state.items.some((item) => item.id === action.payload)) return;
      state.items = state.items.filter((item) => item.id !== action.payload);
      if (state.selectedId === action.payload) state.selectedId = null;
    },
    // Selection is UI state: it changes the present, but it is not an undo step.
    shapeSelected(state, action: PayloadAction<number | null>) {
      if (state.selectedId === action.payload) return;
      state.selectedId = action.payload;
    },
  },
});

export const { shapeAdded, shapeMoved, shapeRecolored, shapeRemoved, shapeSelected } = shapesSlice.actions;

export const shapeLabel = (shape: Shape) => `${shape.kind === 'circle' ? 'Circle' : 'Square'} ${shape.id}`;
