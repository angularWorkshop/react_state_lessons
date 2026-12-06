import { useMachine } from '@xstate/react';
import type { ReactElement } from 'react';

import { toUploadFile } from '../api/upload-api';
import { uploadsMachine } from '../machines/uploads-machine';
import { UploadItem } from './upload-item';

export function UploadPanel({ logic = uploadsMachine }: { logic?: typeof uploadsMachine }): ReactElement {
  const [snapshot, send] = useMachine(logic);
  const { uploads } = snapshot.context;

  return (
    <section>
      <div className="row">
        <input
          type="file"
          multiple
          aria-label="Choose files"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? [], toUploadFile);
            if (files.length > 0) send({ type: 'ADD', files });
            event.target.value = '';
          }}
        />
        <button type="button" onClick={() => send({ type: 'CLEAR_FINISHED' })}>
          Clear finished
        </button>
      </div>

      {uploads.length === 0 ? (
        <p className="muted">No uploads</p>
      ) : (
        <ul aria-label="Uploads">
          {uploads.map((entry) => (
            <UploadItem key={entry.id} entry={entry} onRemove={() => send({ type: 'REMOVE', id: entry.id })} />
          ))}
        </ul>
      )}
    </section>
  );
}
