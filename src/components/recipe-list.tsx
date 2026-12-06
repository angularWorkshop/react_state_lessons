import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState, type ReactElement } from 'react';

import { recipeQueries } from '../queries/recipe-queries';

interface RecipeListProps {
  onOpen: (id: number) => void;
}

export function RecipeList({ onOpen }: RecipeListProps): ReactElement {
  const queryClient = useQueryClient();
  const { data: recipes, isPending, isError } = useQuery(recipeQueries.list());
  const [opening, setOpening] = useState<string | null>(null);
  const [openError, setOpenError] = useState(false);
  const latestRequest = useRef(0);

  function prefetch(id: number) {
    // Fresh data is not requested again, a running request is reused,
    // and a failed prefetch is nobody's business: the click will try again.
    queryClient.query(recipeQueries.detail(id)).catch(() => undefined);
  }

  async function open(id: number, title: string) {
    const request = ++latestRequest.current;
    setOpening(title);
    setOpenError(false);
    try {
      // Like the old ensureQueryData: anything in the cache is good enough to navigate,
      // even stale (the page refetches it in the background). Otherwise wait for the server.
      await queryClient.query({ ...recipeQueries.detail(id), staleTime: 'static' });
      // The user may have clicked another recipe meanwhile: the latest click wins.
      if (request === latestRequest.current) onOpen(id);
    } catch {
      if (request === latestRequest.current) setOpenError(true);
    } finally {
      if (request === latestRequest.current) setOpening(null);
    }
  }

  if (isPending) return <p>Loading recipes…</p>;
  if (isError) return <p className="error">Could not load recipes</p>;

  return (
    <section>
      {opening ? <p className="muted">Opening {opening}…</p> : null}
      {openError ? (
        <p role="alert" className="error">
          Could not open recipe
        </p>
      ) : null}
      <ul aria-label="Recipes">
        {recipes.map((recipe) => (
          <li key={recipe.id}>
            <button
              type="button"
              onMouseEnter={() => prefetch(recipe.id)}
              onFocus={() => prefetch(recipe.id)}
              onClick={() => void open(recipe.id, recipe.title)}
            >
              {recipe.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
