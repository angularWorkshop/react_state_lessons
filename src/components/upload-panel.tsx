// TODO: панель очереди. Не хватает пустого состояния «No uploads» и кнопки «Clear finished».
// Выбор того же файла второй раз тоже должен срабатывать.
import { useMachine } from '@xstate/react';
import type { ReactElement } from 'react';

import { toUploadFile } from '../api/upload-api';
import { uploadsMachine } from '../machines/uploads-machine';
import { UploadItem } from './upload-item';

export function UploadPanel({ logic = uploadsMachine }: { logic?: typeof uploadsMachine }): ReactElement {
  const [snapshot, send] = useMachine(logic);

  return (
    <section>
      <div className="row">
        <input
          type="file"
          multiple
          aria-label="Choose files"
          onChange={(event) => send({ type: 'ADD', files: Array.from(event.target.files ?? [], toUploadFile) })}
        />
      </div>

      <ul aria-label="Uploads">
        {snapshot.context.uploads.map((entry) => (
          <UploadItem key={entry.id} entry={entry} onRemove={() => send({ type: 'REMOVE', id: entry.id })} />
        ))}
      </ul>
    </section>
  );
}
