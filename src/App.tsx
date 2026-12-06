import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore, type AppStore } from './app/store';
import { HistoryControls } from './features/history/history-controls';
import { ShapesBoard } from './features/shapes/shapes-board';

export function App({ store: providedStore }: { store?: AppStore }): ReactElement {
  const [store] = useState(() => providedStore ?? makeStore());

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Shapes with undo</h1>
        <HistoryControls />
        <ShapesBoard />
      </main>
    </Provider>
  );
}
