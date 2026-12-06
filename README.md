# Normalization 2: Memoized Selectors over Normalized Data

Lesson branch for the EduTec course "State management in React".

## Goal

Write a memoizing `createSelector` by hand, build denormalizing selectors on top of it and make each post re-render only when its own data changes.

## Requirements

- `createSelector(inputs, combiner)` recomputes only when one of the input results changes (`Object.is`) and passes extra arguments to the inputs
- the returned selector exposes `recomputations()`
- `makeSelectPostView()` returns `{ id, title, authorName, commentCount, likes }` or `null` and keeps the same object when unrelated entities change
- `makeSelectPostsByAuthor()` creates an independent cache per instance and returns the shared `EMPTY_IDS` for an author without posts
- `selectAuthorStats` sorts authors by post count (descending), ties by name
- `PostItem` is wrapped in `memo` and creates its own selector instance with `useMemo`; renaming an author or liking a post re-renders only the affected items
- no `reselect` or `@reduxjs/toolkit`: memoization is written by hand

## Files to edit

- `src/selectors/create-selector.ts`
- `src/selectors/feed-selectors.ts`
- `src/components/post-item.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
