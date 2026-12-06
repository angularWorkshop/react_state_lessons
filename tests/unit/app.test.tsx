import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { recipesApi, type Recipe, type RecipeSummary } from '../../src/api/recipes';
import { RecipesApp } from '../../src/components/recipes-app';
import { recipeQueries } from '../../src/queries/recipe-queries';

const RECIPES: Recipe[] = [
  { id: 1, title: 'Pancakes', minutes: 20, steps: ['Mix', 'Fry'] },
  { id: 2, title: 'Borscht', minutes: 90, steps: ['Cook the broth', 'Add beets'] },
  { id: 3, title: 'Omelette', minutes: 10, steps: ['Beat the eggs'] },
];

// A backend that answers only when the test says so.
function createBackend() {
  const pending: Array<{ key: string; resolve: (value: never) => void; reject: (error: Error) => void }> = [];
  const requests: string[] = [];

  const wait = <T,>(key: string) =>
    new Promise<T>((resolve, reject) => {
      requests.push(key);
      pending.push({ key, resolve: resolve as (value: never) => void, reject });
    });
  const take = (key: string) => {
    const index = pending.findIndex((item) => item.key === key);
    if (index < 0) throw new Error(`no pending request ${key}`);
    return pending.splice(index, 1)[0]!;
  };

  return {
    requests,
    detailRequests: () => requests.filter((key) => key.startsWith('detail')),
    list: () => wait<RecipeSummary[]>('list'),
    detail: (id: number) => wait<Recipe>(`detail ${id}`),
    answerList: () => take('list').resolve(RECIPES.map(({ id, title }) => ({ id, title })) as never),
    answerDetail: (id: number) => take(`detail ${id}`).resolve({ ...RECIPES.find((recipe) => recipe.id === id)! } as never),
    failDetail: (id: number) => take(`detail ${id}`).reject(new Error('Server error')),
  };
}

let queryClient: QueryClient;
let backend: ReturnType<typeof createBackend>;

beforeEach(() => {
  backend = createBackend();
  vi.spyOn(recipesApi, 'list').mockImplementation(() => backend.list());
  vi.spyOn(recipesApi, 'detail').mockImplementation((id) => backend.detail(id));
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => {
  queryClient.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const flush = () => act(() => new Promise((done) => setTimeout(done, 10)));

async function step(action: () => void) {
  await act(async () => action());
  await flush();
}

const recipeButton = (name: string) => within(screen.getByRole('list', { name: 'Recipes' })).getByRole('button', { name });
const hover = (name: string) => step(() => fireEvent.mouseEnter(recipeButton(name)));
const open = (name: string) => step(() => fireEvent.click(recipeButton(name)));

async function renderList() {
  render(
    <QueryClientProvider client={queryClient}>
      <RecipesApp />
    </QueryClientProvider>,
  );
  await flush();
  await step(() => backend.answerList());
}

describe('Query options', () => {
  it('one factory describes keys, requests and freshness', () => {
    expect(recipeQueries.list().queryKey).toEqual(['recipes', 'list']);
    expect(recipeQueries.detail(2).queryKey).toEqual(['recipes', 'detail', 2]);
    expect(recipeQueries.detail(2).staleTime).toBe(60_000);
    expect(recipeQueries.list().staleTime).toBe(60_000);
  });
});

describe('Prefetch', () => {
  it('prefetches a recipe on hover and focus, once while it is fresh', async () => {
    await renderList();

    await hover('Pancakes');
    await step(() => fireEvent.focus(recipeButton('Pancakes')));
    expect(backend.detailRequests()).toEqual(['detail 1']);

    await step(() => backend.answerDetail(1));
    await hover('Pancakes');
    expect(backend.detailRequests()).toEqual(['detail 1']);
    expect(queryClient.getQueryData(recipeQueries.detail(1).queryKey)).toMatchObject({ title: 'Pancakes' });
  });

  it('opens a prefetched recipe at once, from the same cache entry', async () => {
    await renderList();
    await hover('Borscht');
    await step(() => backend.answerDetail(2));

    await open('Borscht');

    expect(screen.getByRole('heading', { name: 'Borscht' })).toBeInTheDocument();
    expect(screen.queryByText('Loading recipe…')).not.toBeInTheDocument();
    expect(backend.detailRequests()).toEqual(['detail 2']);
  });

  it('a failed prefetch shows nothing and the click tries again', async () => {
    await renderList();
    await hover('Omelette');
    await step(() => backend.failDetail(3));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await open('Omelette');
    await step(() => backend.answerDetail(3));
    expect(screen.getByRole('heading', { name: 'Omelette' })).toBeInTheDocument();
  });
});

describe('Loading before navigation', () => {
  it('stays on the list with "Opening …" until the data is there, then shows the page complete', async () => {
    await renderList();

    await open('Pancakes');
    expect(screen.getByText('Opening Pancakes…')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Recipes' })).toBeInTheDocument();

    await step(() => backend.answerDetail(1));
    expect(screen.getByRole('heading', { name: 'Pancakes' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Steps' })).toHaveTextContent('MixFry');
    expect(screen.queryByText('Loading recipe…')).not.toBeInTheDocument();
  });

  it('hover and click while the prefetch is running send one request', async () => {
    await renderList();

    await hover('Pancakes');
    await open('Pancakes');
    await open('Pancakes');
    await step(() => backend.answerDetail(1));

    expect(screen.getByRole('heading', { name: 'Pancakes' })).toBeInTheDocument();
    expect(backend.detailRequests()).toEqual(['detail 1']);
  });

  it('stays on the list and shows an error when the recipe cannot be loaded', async () => {
    await renderList();

    await open('Borscht');
    await step(() => backend.failDetail(2));

    expect(screen.getByRole('alert')).toHaveTextContent('Could not open recipe');
    expect(screen.queryByText('Opening Borscht…')).not.toBeInTheDocument();
    expect(recipeButton('Borscht')).toBeInTheDocument();
  });

  it('the latest click wins', async () => {
    await renderList();

    await open('Borscht');
    await open('Omelette');
    await step(() => backend.answerDetail(3));
    expect(screen.getByRole('heading', { name: 'Omelette' })).toBeInTheDocument();

    await step(() => backend.answerDetail(2));
    expect(screen.getByRole('heading', { name: 'Omelette' })).toBeInTheDocument();
  });

  it('navigates with cached data even when it is stale and refreshes it on the page', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    await renderList();
    await hover('Pancakes');
    await step(() => backend.answerDetail(1));

    vi.setSystemTime(Date.now() + 5 * 60_000);
    await open('Pancakes');

    expect(screen.getByRole('heading', { name: 'Pancakes' })).toBeInTheDocument();
    expect(backend.detailRequests()).toEqual(['detail 1', 'detail 1']);
  });

  it('goes back to the list from the cache', async () => {
    await renderList();
    await open('Pancakes');
    await step(() => backend.answerDetail(1));

    await step(() => fireEvent.click(screen.getByRole('button', { name: 'Back' })));

    expect(recipeButton('Pancakes')).toBeInTheDocument();
    expect(backend.requests.filter((key) => key === 'list')).toHaveLength(1);
  });
});

describe('Source checks', () => {
  it('describes queries with queryOptions and never writes keys in components', () => {
    const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

    expect(read('src/queries/recipe-queries.ts')).toMatch(/queryOptions\(/);
    for (const file of ['recipe-list', 'recipe-page']) {
      const source = read(`src/components/${file}.tsx`);
      expect(source).toMatch(/recipeQueries\.detail\(/);
      expect(source).not.toMatch(/queryKey:\s*\[/);
    }
  });
});
