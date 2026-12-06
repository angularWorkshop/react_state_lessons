import type { ReactElement } from 'react';

import { useLocalStorage } from '../browser/use-local-storage';
import { useMediaQuery } from '../browser/use-media-query';
import { useOnlineStatus } from '../browser/use-online-status';

export const DARK_SCHEME = '(prefers-color-scheme: dark)';

export function NetworkStatus(): ReactElement {
  const online = useOnlineStatus();
  return <p data-testid="network">{online ? 'Online' : 'Offline'}</p>;
}

export function ColorScheme(): ReactElement {
  const dark = useMediaQuery(DARK_SCHEME);
  return <p data-testid="scheme">{dark ? 'Dark scheme' : 'Light scheme'}</p>;
}

export function NoteEditor(): ReactElement {
  const [note, setNote, clearNote] = useLocalStorage('note', '');

  return (
    <div className="row">
      <label>
        Note
        <textarea value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      <button type="button" onClick={clearNote}>
        Clear note
      </button>
    </div>
  );
}

export function NotePreview(): ReactElement {
  const [note] = useLocalStorage('note', '');
  return <p data-testid="preview">Preview: {note || '(empty)'}</p>;
}

export interface Settings {
  fontSize: number;
}

export function FontSize(): ReactElement {
  const [settings, setSettings] = useLocalStorage<Settings>('settings', { fontSize: 14 });

  return (
    <div className="row">
      <span data-testid="font-size">Font size: {settings.fontSize}</span>
      <button type="button" onClick={() => setSettings((previous) => ({ ...previous, fontSize: previous.fontSize + 1 }))}>
        Bigger
      </button>
    </div>
  );
}
