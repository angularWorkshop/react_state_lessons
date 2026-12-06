import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { recipeQueries } from '../queries/recipe-queries';

interface RecipePageProps {
  id: number;
  onBack: () => void;
}

export function RecipePage({ id, onBack }: RecipePageProps): ReactElement {
  const { data: recipe, isPending, isError, isFetching } = useQuery(recipeQueries.detail(id));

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
