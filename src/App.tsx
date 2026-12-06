import type { ReactElement } from 'react';

import { AutosaveNote } from './components/autosave-note';
import { CounterButtons } from './components/counter-buttons';
import { Stopwatch } from './components/stopwatch';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Timers and closures</h1>
      <CounterButtons />
      <Stopwatch />
      <AutosaveNote />
    </main>
  );
}
