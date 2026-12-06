import { useSelector } from '@xstate/react';
import type { ReactElement } from 'react';

import { MAX_ATTEMPTS } from '../machines/upload-machine';
import type { UploadEntry } from '../machines/uploads-machine';

type UploadItemProps = {
  entry: UploadEntry;
  onRemove: () => void;
};

export function UploadItem({ entry, onRemove }: UploadItemProps): ReactElement {
  // Each item subscribes to its own child actor, so one upload does not re-render the others.
  const value = useSelector(entry.ref, (snapshot) => snapshot.value);
  const attempt = useSelector(entry.ref, (snapshot) => snapshot.context.attempt);
  const error = useSelector(entry.ref, (snapshot) => snapshot.context.error);

  let text: string;
  switch (value) {
    case 'uploading':
      text = `Uploading (attempt ${attempt} of ${MAX_ATTEMPTS})`;
      break;
    case 'waiting':
      text = `Retrying after error: ${error}`;
      break;
    case 'failed':
      text = `Failed: ${error}`;
      break;
    case 'done':
      text = 'Done';
      break;
    case 'cancelled':
      text = 'Cancelled';
      break;
  }

  const active = value === 'uploading' || value === 'waiting';

  return (
    <li aria-label={entry.name} className="row">
      <strong>{entry.name}</strong>
      <span className={value === 'failed' ? 'error' : 'muted'}>{text}</span>
      {active && (
        <button type="button" onClick={() => entry.ref.send({ type: 'CANCEL' })}>
          Cancel {entry.name}
        </button>
      )}
      {value === 'failed' && (
        <button type="button" onClick={() => entry.ref.send({ type: 'RETRY' })}>
          Retry {entry.name}
        </button>
      )}
      <button type="button" onClick={onRemove}>
        Remove {entry.name}
      </button>
    </li>
  );
}
