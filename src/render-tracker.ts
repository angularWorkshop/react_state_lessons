// Counts renders per component name. Components call trackRender() in their body,
// tests read the numbers. Do not use this trick in production code.
const counts = new Map<string, number>();

export function trackRender(name: string): void {
  counts.set(name, (counts.get(name) ?? 0) + 1);
}

export function renderCount(name: string): number {
  return counts.get(name) ?? 0;
}

export function resetRenderCounts(): void {
  counts.clear();
}
