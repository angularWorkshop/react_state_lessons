# URL State 2: Search-as-you-type with useDeferredValue

Lesson branch for the EduTec course "State management in React".

## Goal

Keep a search field responsive: the input owns what the user types, the URL gets the query after a pause through `replaceState`, the list renders from a deferred value, and Back / Forward still win.

## Requirements

- `useUrlSearch()` starts from the `q` param and returns `{ input, setInput, commit, clear }`
- the URL is written once after a 300 ms pause, trimmed, with `replaceState`; an empty value removes `q`; other params stay
- the hook never writes its own URL value back into the field, so trailing spaces and the cursor position survive
- an external URL change (popstate) overwrites the field and cancels the pending write; unmount cancels it too
- Enter writes immediately, Escape and `Clear` empty the field and the URL immediately
- `SearchPage` passes `useDeferredValue(input)` to a memoized `ResultsList` and marks the stale list with `aria-busy`
- `ResultsList` matches case-insensitively, shows at most 5 cities with `Showing X of N` or `No cities match “q”`

## Files to edit

- `src/search/use-url-search.ts`
- `src/components/search-page.tsx`
- `src/components/results-list.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
