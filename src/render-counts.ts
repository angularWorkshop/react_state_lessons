// Test helper: how many times each row and the details panel rendered. Keep the calls.
export const renderCounts = new Map<string, number>();

export function countRender(name: string): void {
  renderCounts.set(name, (renderCounts.get(name) ?? 0) + 1);
}
