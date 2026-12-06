// The app talks to the backend only through `recipesApi`. The preview uses the fake below;
// tests replace it with a backend that answers only when the test says so.

export interface RecipeSummary {
  id: number;
  title: string;
}

export interface Recipe extends RecipeSummary {
  minutes: number;
  steps: string[];
}

const RECIPES: Recipe[] = [
  { id: 1, title: 'Pancakes', minutes: 20, steps: ['Mix flour, milk and eggs', 'Fry on a hot pan'] },
  { id: 2, title: 'Borscht', minutes: 90, steps: ['Cook the broth', 'Add beets and cabbage', 'Serve with sour cream'] },
  { id: 3, title: 'Omelette', minutes: 10, steps: ['Beat the eggs', 'Cook on low heat'] },
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const recipesApi = {
  async list(): Promise<RecipeSummary[]> {
    await delay(300);
    return RECIPES.map(({ id, title }) => ({ id, title }));
  },

  async detail(id: number): Promise<Recipe> {
    await delay(700);
    const recipe = RECIPES.find((item) => item.id === id);
    if (!recipe) throw new Error('Recipe not found');
    return { ...recipe, steps: [...recipe.steps] };
  },
};
