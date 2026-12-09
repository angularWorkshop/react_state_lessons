// TODO: подпишись на свой дочерний актор через useSelector и покажи все состояния загрузки
// с кнопками Cancel / Retry / Remove (тексты — в задании).
import type { ReactElement } from 'react';

import type { UploadEntry } from '../machines/uploads-machine';

type UploadItemProps = {
  entry: UploadEntry;
  onRemove: () => void;
};

export function UploadItem({ entry, onRemove }: UploadItemProps): ReactElement {
  // Reads the snapshot once during render: the item never updates on its own.
  const value = entry.ref.getSnapshot().value;

  return (
    <li aria-label={entry.name} className="row">
      <strong>{entry.name}</strong>
      <span className="muted">{value === 'done' ? 'Done' : 'Uploading'}</span>
      <button type="button" onClick={onRemove}>
        Remove {entry.name}
      </button>
    </li>
  );
}
