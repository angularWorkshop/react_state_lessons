// Counts how many times each component function ran. Components call countRender('Name')
// at the top of their body; the tests read the numbers. Don't do this in production code.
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
