# Normalization 1: Flatten a Nested API Response

Lesson branch for the EduTec course "State management in React".

## Goal

Turn a nested feed response (posts with authors and comments) into flat `byId`/`allIds` tables by hand, merge the next page into them and update entities in one place through a reducer.

## Requirements

- `normalizeFeed(posts)` returns `{ users, posts, comments }`, each table is `{ byId, allIds }`
- a post keeps `authorId` and `commentIds`, a comment keeps `authorId` and `postId`; no nested objects are left
- every user and post is stored once, `allIds` follows the order of first appearance, a post without comments gets `commentIds: []`
- `mergeFeed(state, page)` appends a page without duplicates, keeps references of unchanged entities and returns the same state when nothing changed
- `feedReducer` handles `pageLoaded`, `userRenamed`, `commentAdded` and `commentRemoved` immutably and returns the same state for no-op actions
- renaming a user updates the name in every post and comment on screen

## Files to edit

- `src/feed/normalize-feed.ts`
- `src/feed/merge-feed.ts`
- `src/feed/feed-reducer.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
