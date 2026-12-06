import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { recipeQueries } from '../queries/recipe-queries';

interface RecipeListProps {
  onOpen: (id: number) => void;
}

// TODO:
//   - hover or focus on a recipe: prefetch it (queryClient.query(recipeQueries.detail(id))).
//     Fresh data must not be requested again; a failed prefetch shows nothing and throws nothing;
//   - click: load the recipe first, then call onOpen(id). Anything already in the cache, even stale,
//     is good enough to navigate (staleTime: 'static' for this call). Meanwhile show
//     "Opening <title>…" and keep the list;
//   - if loading fails: stay on the list, role="alert" "Could not open recipe";
//   - two clicks on different recipes: the latest click wins.
export function RecipeList({ onOpen }: RecipeListProps): ReactElement {
  const { data: recipes, isPending, isError } = useQuery(recipeQueries.list());

  if (isPending) return <p>Loading recipes…</p>;
  if (isError) return <p className="error">Could not load recipes</p>;

  return (
    <section>
      <ul aria-label="Recipes">
        {recipes.map((recipe) => (
          <li key={recipe.id}>
            <button type="button" onClick={() => onOpen(recipe.id)}>
              {recipe.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
