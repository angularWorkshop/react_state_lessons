import { useState, type ReactElement } from 'react';

import { RecipeList } from './recipe-list';
import { RecipePage } from './recipe-page';

type Route = { name: 'list' } | { name: 'recipe'; id: number };

// A tiny "router": enough to show what happens before and after navigation.
export function RecipesApp(): ReactElement {
  const [route, setRoute] = useState<Route>({ name: 'list' });

  return route.name === 'list' ? (
    <RecipeList onOpen={(id) => setRoute({ name: 'recipe', id })} />
  ) : (
    <RecipePage id={route.id} onBack={() => setRoute({ name: 'list' })} />
  );
}
