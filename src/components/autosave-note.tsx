import { useState, type ReactElement } from 'react';

import { useInterval } from '../hooks/use-interval';

export const AUTOSAVE_MS = 2000;

export function AutosaveNote(): ReactElement {
  const [draft, setDraft] = useState('');
  const [saved, setSaved] = useState('');
  const [saves, setSaves] = useState(0);

  // The callback is a new function on every render and reads `draft` from that render.
  // useInterval has to call the newest one without restarting the timer.
  useInterval(() => {
    if (draft === saved) {
      return;
    }
    setSaved(draft);
    setSaves((count) => count + 1);
  }, AUTOSAVE_MS);

  return (
    <section aria-label="Autosave">
      <h2>Autosave</h2>
      <textarea aria-label="Note" value={draft} onChange={(event) => setDraft(event.target.value)} />
      <p>Last saved: {saved === '' ? '—' : saved}</p>
      <p>Saves: {saves}</p>
    </section>
  );
}
