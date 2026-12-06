// Test helper: how many times each field rendered. Do not remove the call from TextField.
export const renderCounts = new Map<string, number>();

export function countRender(name: string): void {
  renderCounts.set(name, (renderCounts.get(name) ?? 0) + 1);
}
