import { Provider } from 'jotai';
import type { ReactElement } from 'react';

import { AddItemForm } from './components/add-item-form';
import { DetailsPanel } from './components/details-panel';
import { ItemList } from './components/item-list';
import { Summary } from './components/summary';

export function App(): ReactElement {
  return (
    <Provider>
      <main className="page">
        <h1>Shopping list</h1>
        <AddItemForm />
        <Summary />
        <ItemList />
        <DetailsPanel />
      </main>
    </Provider>
  );
}
