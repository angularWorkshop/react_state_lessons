import { Provider, useAtom, useAtomValue, useStore, type Store } from 'jotai';
import { useHydrateAtoms } from 'jotai/utils';
import type { ReactElement } from 'react';

import { noteTextAtom } from '../note-atoms';
import { fontSizeAtom, themeAtom } from '../settings-atoms';

type Props = { label: string; initialText: string };

function NoteBody({ label, initialText, settingsStore }: Props & { settingsStore: Store }): ReactElement {
  // Inside the nested Provider: hydrates the editor's own store, once per store.
  useHydrateAtoms([[noteTextAtom, initialText]]);
  const [text, setText] = useAtom(noteTextAtom);
  // Settings belong to the app store, not to this editor.
  const theme = useAtomValue(themeAtom, { store: settingsStore });
  const fontSize = useAtomValue(fontSizeAtom, { store: settingsStore });

  return (
    <section data-testid={`note-${label}`} data-theme={theme}>
      <label>
        {label}
        <textarea style={{ fontSize }} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <p className="muted">Characters: {text.length}</p>
    </section>
  );
}

export function NoteEditor({ label, initialText }: Props): ReactElement {
  // Still outside the nested Provider: this is the app store.
  const appStore = useStore();

  return (
    <Provider>
      <NoteBody label={label} initialText={initialText} settingsStore={appStore} />
    </Provider>
  );
}
