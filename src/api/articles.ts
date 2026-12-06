// The app talks to the backend only through `articlesApi`. The preview uses the fake below;
// tests replace `fetchPage` with a backend that answers only when the test says so.

export interface Article {
  id: number;
  title: string;
}

export interface ArticlePage {
  items: Article[];
  page: number;
  totalPages: number;
}

export const PAGE_SIZE = 3;

export const articleKeys = {
  all: ['articles'] as const,
  pages: () => [...articleKeys.all, 'page'] as const,
  page: (page: number) => [...articleKeys.pages(), page] as const,
};

const ARTICLES: Article[] = Array.from({ length: 11 }, (_, index) => ({
  id: index + 1,
  title: `Article ${index + 1}`,
}));

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const articlesApi = {
  async fetchPage(page: number): Promise<ArticlePage> {
    await delay(600);
    const start = (page - 1) * PAGE_SIZE;
    return {
      items: ARTICLES.slice(start, start + PAGE_SIZE),
      page,
      totalPages: Math.ceil(ARTICLES.length / PAGE_SIZE),
    };
  },
};
