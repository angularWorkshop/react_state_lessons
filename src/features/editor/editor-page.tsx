import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { bodyChanged, previewToggled, selectBody, selectShowPreview, selectTitle, titleChanged } from './editor-slice';

export function EditorPage(): ReactElement {
  const dispatch = useAppDispatch();
  const title = useAppSelector(selectTitle);
  const body = useAppSelector(selectBody);
  const showPreview = useAppSelector(selectShowPreview);

  return (
    <section>
      <div className="row">
        <input aria-label="Title" value={title} onChange={(event) => dispatch(titleChanged(event.target.value))} />
        <label>
          <input type="checkbox" checked={showPreview} onChange={() => dispatch(previewToggled())} />
          Preview
        </label>
      </div>
      <textarea aria-label="Body" rows={8} cols={60} value={body} onChange={(event) => dispatch(bodyChanged(event.target.value))} />
      {showPreview && (
        <article aria-label="Preview">
          <h2>{title || 'Untitled'}</h2>
          <p>{body}</p>
        </article>
      )}
    </section>
  );
}
