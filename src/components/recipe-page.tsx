import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { recipesApi } from '../api/recipes';

interface RecipePageProps {
  id: number;
  onBack: () => void;
}

// TODO: this page has its own idea of the key, so it never finds what the list has prefetched.
// Use the shared description: recipeQueries.detail(id).
export function RecipePage({ id, onBack }: RecipePageProps): ReactElement {
  const { data: recipe, isPending, isError, isFetching } = useQuery({
    queryKey: ['recipe', id],
    queryFn: () => recipesApi.detail(id),
  });

  return (
    <article aria-label="Recipe">
      <button type="button" onClick={onBack}>
        Back
      </button>
      {isPending ? <p>Loading recipe…</p> : null}
      {isError ? <p className="error">Could not load recipe</p> : null}
      {recipe ? (
        <>
          <h2>{recipe.title}</h2>
          <p>
            {recipe.minutes} min{isFetching ? ' · refreshing…' : ''}
          </p>
          <ol aria-label="Steps">
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </>
      ) : null}
    </article>
  );
}
