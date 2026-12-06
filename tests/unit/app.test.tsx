import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler } from 'react';

import { App } from '../../src/App';
import { PostItem } from '../../src/components/post-item';
import type { FeedState } from '../../src/feed/types';
import { createSelector } from '../../src/selectors/create-selector';
import {
  EMPTY_IDS,
  makeSelectPostsByAuthor,
  makeSelectPostView,
  selectAuthorStats,
} from '../../src/selectors/feed-selectors';
import { feedStore, likePost, renameUser, resetFeed } from '../../src/store/feed-store';
import { initialFeed } from '../../src/store/initial-feed';

beforeEach(() => {
  act(() => resetFeed());
});

function renamed(state: FeedState, userId: string, name: string): FeedState {
  return {
    ...state,
    users: { ...state.users, byId: { ...state.users.byId, [userId]: { ...state.users.byId[userId]!, name } } },
  };
}

function liked(state: FeedState, postId: string): FeedState {
  const post = state.posts.byId[postId]!;
  return {
    ...state,
    posts: { ...state.posts, byId: { ...state.posts.byId, [postId]: { ...post, likes: post.likes + 1 } } },
  };
}

describe('Normalization 2 — createSelector', () => {
  it('returns the cached result for the same inputs and calls the combiner once', () => {
    const combiner = vi.fn((ids: string[]) => ids.map((id) => id.toUpperCase()));
    const select = createSelector([(state: FeedState) => state.posts.allIds], combiner);

    const first = select(initialFeed);
    const second = select(initialFeed);

    expect(first).toEqual(['P1', 'P2', 'P3', 'P4']);
    expect(second).toBe(first);
    expect(combiner).toHaveBeenCalledTimes(1);
    expect(select.recomputations()).toBe(1);
  });

  it('recomputes when an input result changes', () => {
    const select = createSelector([(state: FeedState) => state.users], (users) => users.allIds.length);

    select(initialFeed);
    select(renamed(initialFeed, 'u1', 'Anna'));

    expect(select.recomputations()).toBe(2);
  });

  it('does not recompute when only an unrelated slice changed', () => {
    const select = createSelector([(state: FeedState) => state.users], (users) => ({ count: users.allIds.length }));

    const first = select(initialFeed);
    const second = select(liked(initialFeed, 'p1'));

    expect(second).toBe(first);
    expect(select.recomputations()).toBe(1);
  });

  it('passes extra arguments to every input selector', () => {
    const select = createSelector(
      [(state: FeedState, id: string) => state.posts.byId[id], (_state: FeedState, id: string) => id],
      (post, id) => `${id}:${post?.title ?? 'none'}`,
    );

    expect(select(initialFeed, 'p2')).toBe('p2:Selectors 101');
    expect(select(initialFeed, 'zzz')).toBe('zzz:none');
    expect(select.recomputations()).toBe(2);
  });
});

describe('Normalization 2 — feed selectors', () => {
  it('builds a denormalized post view and returns null for an unknown id', () => {
    const select = makeSelectPostView();

    expect(select(initialFeed, 'p1')).toEqual({
      id: 'p1',
      title: 'Normalize your state',
      authorName: 'Ann',
      commentCount: 2,
      likes: 3,
    });
    expect(makeSelectPostView()(initialFeed, 'missing')).toBeNull();
  });

  it('keeps the same view when other users or posts change and updates it for its own author', () => {
    const select = makeSelectPostView();
    const before = select(initialFeed, 'p1');

    const otherChanges = liked(renamed(initialFeed, 'u2', 'Bob'), 'p2');
    expect(select(otherChanges, 'p1')).toBe(before);

    const ownAuthor = renamed(otherChanges, 'u1', 'Anna');
    expect(select(ownAuthor, 'p1')).toEqual({ ...before, authorName: 'Anna' });
  });

  it('gives each selector instance its own cache', () => {
    const forAnn = makeSelectPostsByAuthor();
    const forBoris = makeSelectPostsByAuthor();

    const annPosts = forAnn(initialFeed, 'u1');
    forBoris(initialFeed, 'u2');
    forBoris(initialFeed, 'u2');

    expect(forAnn(initialFeed, 'u1')).toBe(annPosts);
    expect(annPosts).toEqual(['p1', 'p3']);
    expect(forAnn.recomputations()).toBe(1);
    expect(forBoris.recomputations()).toBe(1);
  });

  it('returns the shared EMPTY_IDS for an author without posts', () => {
    expect(makeSelectPostsByAuthor()(initialFeed, 'u4')).toBe(EMPTY_IDS);
    expect(makeSelectPostsByAuthor()(liked(initialFeed, 'p1'), 'nobody')).toBe(EMPTY_IDS);
  });

  it('sorts author stats by post count, ties by name, and memoizes the result', () => {
    const stats = selectAuthorStats(initialFeed);

    expect(stats.map((stat) => `${stat.name}:${stat.postCount}`)).toEqual(['Ann:2', 'Boris:1', 'Chen:1', 'Dana:0']);
    expect(selectAuthorStats(initialFeed)).toBe(stats);
  });
});

describe('Normalization 2 — UI', () => {
  it('filters posts by author', () => {
    render(<App />);

    expect(screen.getAllByRole('article')).toHaveLength(4);
    fireEvent.change(screen.getByRole('combobox', { name: 'Author' }), { target: { value: 'u1' } });

    expect(screen.getAllByRole('article').map((post) => post.getAttribute('aria-label'))).toEqual([
      'Normalize your state',
      'Context pitfalls',
    ]);
    fireEvent.change(screen.getByRole('combobox', { name: 'Author' }), { target: { value: 'u4' } });
    expect(screen.getByText('No posts yet')).toBeInTheDocument();
  });

  function renderItems(ids: string[]) {
    const renders: Record<string, number> = {};
    render(
      <>
        {ids.map((id) => (
          <Profiler key={id} id={id} onRender={() => (renders[id] = (renders[id] ?? 0) + 1)}>
            <PostItem id={id} />
          </Profiler>
        ))}
      </>,
    );
    return renders;
  }

  it('re-renders only the posts of a renamed author', () => {
    const renders = renderItems(['p1', 'p2', 'p3', 'p4']);
    const mounted = { ...renders };

    act(() => renameUser('u1', 'Anna'));

    expect(screen.getAllByText('by Anna')).toHaveLength(2);
    expect(renders.p1).toBe(mounted.p1! + 1);
    expect(renders.p3).toBe(mounted.p3! + 1);
    expect(renders.p2).toBe(mounted.p2);
    expect(renders.p4).toBe(mounted.p4);
  });

  it('re-renders only the liked post', () => {
    const renders = renderItems(['p1', 'p2', 'p3', 'p4']);
    const mounted = { ...renders };

    fireEvent.click(screen.getByRole('button', { name: 'Like Entity tables' }));

    expect(within(screen.getByRole('article', { name: 'Entity tables' })).getByText('Likes: 6')).toBeInTheDocument();
    expect(feedStore.getState().posts.byId.p4!.likes).toBe(6);
    expect(renders.p4).toBe(mounted.p4! + 1);
    expect(renders.p1).toBe(mounted.p1);
    expect(renders.p2).toBe(mounted.p2);
    expect(renders.p3).toBe(mounted.p3);
  });

  it('does not re-render posts when another author without posts is renamed', () => {
    const renders = renderItems(['p1', 'p2']);
    const mounted = { ...renders };

    act(() => {
      renameUser('u4', 'Daria');
      likePost('p3');
    });

    expect(renders).toEqual(mounted);
  });
});

describe('Normalization 2 — source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('memoizes by hand and gives every PostItem its own selector', () => {
    const selectors = read('src/selectors/create-selector.ts') + read('src/selectors/feed-selectors.ts');
    const item = read('src/components/post-item.tsx');

    expect(selectors).not.toMatch(/from\s+['"](reselect|@reduxjs\/toolkit)['"]/);
    expect(item).toMatch(/memo\(/);
    expect(item).toMatch(/useMemo\(\s*(makeSelectPostView|\(\)\s*=>\s*makeSelectPostView\(\))/);
  });
});
