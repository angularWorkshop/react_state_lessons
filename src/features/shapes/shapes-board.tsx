import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import type { RootState } from '../../app/store';
import { COLORS, shapeAdded, shapeLabel, shapeMoved, shapeRecolored, shapeRemoved, shapeSelected } from './shapes-slice';

const selectShapes = (state: RootState) => state.shapes.present.items;
const selectSelectedId = (state: RootState) => state.shapes.present.selectedId;

export function ShapesBoard(): ReactElement {
  const dispatch = useAppDispatch();
  const shapes = useAppSelector(selectShapes);
  const selectedId = useAppSelector(selectSelectedId);
  const selected = shapes.find((shape) => shape.id === selectedId);

  return (
    <section>
      <div className="row">
        <button type="button" onClick={() => dispatch(shapeAdded('circle'))}>
          Add circle
        </button>
        <button type="button" onClick={() => dispatch(shapeAdded('square'))}>
          Add square
        </button>
      </div>

      <ul aria-label="Shapes">
        {shapes.map((shape) => (
          <li key={shape.id} className="row">
            <button
              type="button"
              aria-pressed={shape.id === selectedId}
              onClick={() => dispatch(shapeSelected(shape.id === selectedId ? null : shape.id))}
            >
              {shapeLabel(shape)}
            </button>
            <span className="muted">
              at ({shape.x}, {shape.y}), {shape.color}
            </span>
          </li>
        ))}
      </ul>

      {selected && (
        <div className="row" role="group" aria-label="Selected shape">
          <button type="button" onClick={() => dispatch(shapeMoved({ id: selected.id, dx: 10, dy: 0 }))}>
            Move right
          </button>
          <button
            type="button"
            onClick={() => {
              const next = COLORS[(COLORS.indexOf(selected.color as (typeof COLORS)[number]) + 1) % COLORS.length]!;
              dispatch(shapeRecolored({ id: selected.id, color: next }));
            }}
          >
            Recolor
          </button>
          <button type="button" onClick={() => dispatch(shapeRemoved(selected.id))}>
            Remove
          </button>
        </div>
      )}
    </section>
  );
}
