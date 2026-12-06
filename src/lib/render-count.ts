// A tiny render counter for the tests: each call during render adds one.
// It shows which component re-rendered, which a <Profiler> around the form cannot do:
// it would also fire when only a child re-renders.
export const renderCounts: Record<string, number> = {};

export function useRenderCount(name: string): void {
  renderCounts[name] = (renderCounts[name] ?? 0) + 1;
}

export function resetRenderCounts(): void {
  for (const key of Object.keys(renderCounts)) {
    renderCounts[key] = 0;
  }
}
