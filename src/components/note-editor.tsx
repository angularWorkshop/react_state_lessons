import { useAtom, useAtomValue } from 'jotai';
import type { ReactElement } from 'react';

import { noteTextAtom } from '../note-atoms';
import { fontSizeAtom, themeAtom } from '../settings-atoms';

type Props = { label: string; initialText: string };

// TODO: every editor must have its own note:
//   - render a nested <Provider> and read noteTextAtom inside it;
//   - start from initialText with useHydrateAtoms (it hydrates the store of the nearest Provider,
//     so call it in a component inside the nested Provider);
//   - the theme and the font size still come from the app store (useStore() outside the nested
//     Provider, then useAtomValue(atom, { store })).
export function NoteEditor({ label, initialText }: Props): ReactElement {
  void initialText;
  const [text, setText] = useAtom(noteTextAtom);
  const theme = useAtomValue(themeAtom);
  const fontSize = useAtomValue(fontSizeAtom);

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
