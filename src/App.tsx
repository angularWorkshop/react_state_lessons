import { Provider } from 'jotai';
import type { ReactElement } from 'react';

import { ReadingsSummary } from './components/readings-summary';
import { SaveButton } from './components/save-button';
import { TemperatureInputs } from './components/temperature-inputs';

export function App(): ReactElement {
  // Atoms hold no values themselves: values live in a store. The Provider gives this tree its own store.
  return (
    <Provider>
      <main className="page">
        <h1>Jotai converter</h1>
        <TemperatureInputs />
        <SaveButton />
        <ReadingsSummary />
      </main>
    </Provider>
  );
}
