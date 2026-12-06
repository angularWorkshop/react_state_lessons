# RTK Query: Merged Pages, Polling and Prefetch

Completed solution for the EduTec course "State management in React".

## Goal

Build an endless feed on one cache entry per tag, poll an unread counter, skip a query without an argument and prefetch a post on hover.

## Requirements

- `getFeed({ tag, page })` keeps one cache entry per tag (`serializeQueryArgs`), appends later pages without duplicates and restarts on page 1 (`merge`), and refetches when the page changes (`forceRefetch`)
- `Feed` shows `Loading posts…` until the current tag has data, never mixes tags, disables `Load more` while fetching and hides it after the last page
- `PostDetails` uses `skipToken` while no post is selected and shows `Select a post`
- hovering a post title prefetches it with `usePrefetch('getPost')`
- `UnreadBadge` polls every `UNREAD_POLL_MS` ms; the `Live updates` checkbox turns polling off without losing the last value

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
