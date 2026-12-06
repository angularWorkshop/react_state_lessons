// Fake backend for the dashboard. Every request is written to `calls`.
// Rates change on every request, so a refetch is visible on screen.

export interface Rates {
  usd: number;
  eur: number;
}

export interface Profile {
  name: string;
  role: string;
}

export interface Report {
  rows: number;
  generatedAt: string;
}

export type Endpoint = 'rates' | 'profile' | 'news' | 'report';

export const dashboardKeys = {
  rates: ['rates'] as const,
  profile: ['profile'] as const,
  news: ['news'] as const,
  report: ['report'] as const,
};

export const calls: Endpoint[] = [];

export function resetCalls(): void {
  calls.length = 0;
}

export const callsTo = (endpoint: Endpoint): number => calls.filter((call) => call === endpoint).length;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const dashboardApi = {
  async rates(): Promise<Rates> {
    calls.push('rates');
    const version = callsTo('rates');
    await delay(10);
    return { usd: 90 + version, eur: 100 + version };
  },

  async profile(): Promise<Profile> {
    calls.push('profile');
    await delay(10);
    return { name: 'Anna Petrova', role: 'Analyst' };
  },

  async news(): Promise<string[]> {
    calls.push('news');
    await delay(10);
    return ['Markets open higher', 'New office in Kazan'];
  },

  async report(): Promise<Report> {
    calls.push('report');
    const version = callsTo('report');
    await delay(10);
    return { rows: 1200, generatedAt: `run #${version}` };
  },
};
