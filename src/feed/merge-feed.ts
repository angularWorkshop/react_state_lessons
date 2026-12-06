import type { NormalizedFeed, Table } from './types';

function sameValue(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => Object.is(item, b[index]));
  }
  return Object.is(a, b);
}

// Shallow comparison; arrays of ids are compared item by item.
function sameEntity(a: object, b: object): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  return (
    aKeys.length === bKeys.length &&
    aKeys.every((key) => sameValue(a[key as keyof typeof a], b[key as keyof typeof b]))
  );
}

function mergeTable<T extends object>(current: Table<T>, incoming: Table<T>): Table<T> {
  let byId = current.byId;
  let allIds = current.allIds;

  for (const id of incoming.allIds) {
    const next = incoming.byId[id]!;
    const existing = current.byId[id];

    if (existing && sameEntity(existing, next)) {
      continue; // keep the old reference: memoized components will not re-render
    }
    if (byId === current.byId) {
      byId = { ...current.byId };
    }
    byId[id] = next;
    if (!existing) {
      if (allIds === current.allIds) {
        allIds = [...current.allIds];
      }
      allIds.push(id);
    }
  }

  return byId === current.byId && allIds === current.allIds ? current : { byId, allIds };
}

export function mergeFeed(state: NormalizedFeed, page: NormalizedFeed): NormalizedFeed {
  const users = mergeTable(state.users, page.users);
  const posts = mergeTable(state.posts, page.posts);
  const comments = mergeTable(state.comments, page.comments);

  if (users === state.users && posts === state.posts && comments === state.comments) {
    return state;
  }
  return { users, posts, comments };
}
