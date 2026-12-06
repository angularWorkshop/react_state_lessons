// A tiny render counter. Components call countRender('name') in their body,
// tests read getRenderCount('name') to see who re-rendered.
const counts = new Map<string, number>();

export function countRender(name: string): void {
  counts.set(name, (counts.get(name) ?? 0) + 1);
}

export function getRenderCount(name: string): number {
  return counts.get(name) ?? 0;
}

export function resetRenderCounts(): void {
  counts.clear();
}
