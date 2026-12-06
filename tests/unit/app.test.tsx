import { fireEvent, render, screen, within } from '@testing-library/react';

import { App } from '../../src/App';
import { feedReducer } from '../../src/feed/feed-reducer';
import { firstPage, secondPage } from '../../src/feed/fixtures';
import { mergeFeed } from '../../src/feed/merge-feed';
import { normalizeFeed } from '../../src/feed/normalize-feed';
import { emptyFeed, type ApiPost } from '../../src/feed/types';

const ann = { id: 'u1', name: 'Ann' };
const boris = { id: 'u2', name: 'Boris' };

describe('Normalization 1 — normalizeFeed', () => {
  it('returns empty tables for an empty response', () => {
    expect(normalizeFeed([])).toEqual(emptyFeed());
  });

  it('keeps ids instead of nested objects in posts and comments', () => {
    const feed = normalizeFeed(firstPage);

    expect(feed.posts.byId.p1).toEqual({
      id: 'p1',
      title: 'Normalize your state',
      authorId: 'u1',
      commentIds: ['c1', 'c2'],
    });
    expect(feed.comments.byId.c1).toEqual({ id: 'c1', text: 'Finally!', authorId: 'u2', postId: 'p1' });
    expect(feed.comments.allIds).toEqual(['c1', 'c2', 'c3']);
  });

  it('stores every user once, in order of first appearance', () => {
    const feed = normalizeFeed(firstPage);

    expect(feed.users.allIds).toEqual(['u1', 'u2', 'u3']);
    expect(feed.users.byId).toEqual({
      u1: { id: 'u1', name: 'Ann' },
      u2: { id: 'u2', name: 'Boris' },
      u3: { id: 'u3', name: 'Chen' },
    });
  });

  it('gives posts with empty or missing comments an empty commentIds array', () => {
    const feed = normalizeFeed([
      { id: 'a', title: 'Empty', author: ann, comments: [] },
      { id: 'b', title: 'Missing', author: boris },
    ]);

    expect(feed.posts.byId.a!.commentIds).toEqual([]);
    expect(feed.posts.byId.b!.commentIds).toEqual([]);
    expect(feed.comments.allIds).toEqual([]);
  });

  it('keeps a post that comes twice in one response only once', () => {
    const post: ApiPost = { id: 'p1', title: 'Twice', author: ann, comments: [{ id: 'c1', text: 'hi', author: boris }] };

    const feed = normalizeFeed([post, post]);

    expect(feed.posts.allIds).toEqual(['p1']);
    expect(feed.comments.allIds).toEqual(['c1']);
    expect(feed.posts.byId.p1!.commentIds).toEqual(['c1']);
  });
});

describe('Normalization 1 — mergeFeed', () => {
  it('appends the next page without duplicates and replaces changed entities', () => {
    const merged = mergeFeed(normalizeFeed(firstPage), normalizeFeed(secondPage));

    expect(merged.posts.allIds).toEqual(['p1', 'p2', 'p3', 'p4', 'p5']);
    expect(merged.users.allIds).toEqual(['u1', 'u2', 'u3']);
    expect(merged.comments.allIds).toEqual(['c1', 'c2', 'c3', 'c4']);
    expect(merged.users.byId.u3!.name).toBe('Chen Li');
  });

  it('keeps references of entities that did not change', () => {
    const state = normalizeFeed(firstPage);

    const merged = mergeFeed(state, normalizeFeed(secondPage));

    expect(merged.users.byId.u1).toBe(state.users.byId.u1);
    expect(merged.posts.byId.p3).toBe(state.posts.byId.p3);
    expect(merged.comments.byId.c3).toBe(state.comments.byId.c3);
    expect(merged.posts.byId.p1).toBe(state.posts.byId.p1);
  });

  it('returns the same state when the page brings nothing new', () => {
    const state = normalizeFeed(firstPage);

    expect(mergeFeed(state, normalizeFeed([firstPage[0]!, firstPage[2]!]))).toBe(state);
    expect(mergeFeed(state, emptyFeed())).toBe(state);
  });
});

describe('Normalization 1 — feedReducer', () => {
  it('renames a user in one place and leaves posts and other users untouched', () => {
    const state = normalizeFeed(firstPage);

    const next = feedReducer(state, { type: 'userRenamed', userId: 'u1', name: ' Anna ' });

    expect(next.users.byId.u1).toEqual({ id: 'u1', name: 'Anna' });
    expect(next.users.byId.u2).toBe(state.users.byId.u2);
    expect(next.posts).toBe(state.posts);
    expect(next.comments).toBe(state.comments);
    expect(feedReducer(state, { type: 'userRenamed', userId: 'nobody', name: 'X' })).toBe(state);
    expect(feedReducer(state, { type: 'userRenamed', userId: 'u1', name: '   ' })).toBe(state);
  });

  it('adds a comment to the comments table and to its post without mutating', () => {
    const state = normalizeFeed(firstPage);
    const comment = { id: 'c9', postId: 'p2', authorId: 'u1', text: 'First!' };

    const next = feedReducer(state, { type: 'commentAdded', comment });

    expect(next.comments.byId.c9).toEqual(comment);
    expect(next.comments.allIds).toEqual(['c1', 'c2', 'c3', 'c9']);
    expect(next.posts.byId.p2!.commentIds).toEqual(['c9']);
    expect(state.posts.byId.p2!.commentIds).toEqual([]);
    expect(next.posts.byId.p1).toBe(state.posts.byId.p1);
    expect(feedReducer(state, { type: 'commentAdded', comment: { ...comment, postId: 'missing' } })).toBe(state);
  });

  it('removes a comment from the table, the id list and its post', () => {
    const state = normalizeFeed(firstPage);

    const next = feedReducer(state, { type: 'commentRemoved', commentId: 'c1' });

    expect(next.comments.byId.c1).toBeUndefined();
    expect(next.comments.allIds).toEqual(['c2', 'c3']);
    expect(next.posts.byId.p1!.commentIds).toEqual(['c2']);
    expect(feedReducer(state, { type: 'commentRemoved', commentId: 'nope' })).toBe(state);
  });

  it('merges a loaded page through pageLoaded', () => {
    const state = normalizeFeed(firstPage);

    const next = feedReducer(state, { type: 'pageLoaded', posts: secondPage });

    expect(next.posts.allIds).toHaveLength(5);
    expect(feedReducer(next, { type: 'pageLoaded', posts: secondPage })).toBe(next);
  });
});

describe('Normalization 1 — UI', () => {
  it('shows a renamed author in every post and comment', () => {
    render(<App />);

    fireEvent.change(screen.getByRole('combobox', { name: 'Author' }), { target: { value: 'u1' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'New name' }), { target: { value: 'Anna' } });
    fireEvent.click(screen.getByRole('button', { name: 'Rename' }));

    expect(screen.getAllByText('by Anna')).toHaveLength(2);
    expect(screen.getByText('Anna: Thanks')).toBeInTheDocument();
    expect(screen.queryByText('by Ann')).not.toBeInTheDocument();
  });

  it('loads the second page without duplicating the overlapping post', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));

    expect(screen.getAllByRole('article')).toHaveLength(5);
    expect(screen.getByTestId('counts')).toHaveTextContent('5 posts, 3 users, 4 comments');
    expect(within(screen.getByRole('article', { name: 'Entity tables' })).getByText('by Chen Li')).toBeInTheDocument();
    expect(screen.getByText('Chen Li: Nice one')).toBeInTheDocument();
  });
});
