import type { NormalizedFeed } from './types';

// TODO: merge the next page into the current tables.
// - new ids go to the end of allIds, ids that are already there keep their position
// - an entity whose fields did not change keeps its old object (compare field by field,
//   arrays of ids item by item); a changed one is replaced
// - a table without changes stays the same object; if nothing changed at all, return `state`
export function mergeFeed(state: NormalizedFeed, _page: NormalizedFeed): NormalizedFeed {
  return state;
}
