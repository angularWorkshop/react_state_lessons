# RTK Query: Token Refresh and Retry in a Custom baseQuery

Lesson branch for the EduTec course "State management in React".

## Goal

Wrap fetchBaseQuery so that an expired access token is refreshed once, the failed requests are retried, and a failed refresh logs the user out.

## Requirements

- every request carries `Authorization: Bearer <accessToken>` from the store; no header without a token
- on 401 the base query calls `POST auth/refresh` with `{ refreshToken }`, stores the new tokens and retries the request once
- parallel 401s share one refresh; a request started during a refresh waits for it; a 401 that arrives after another request already refreshed is retried without a new refresh
- a failed refresh (or no refresh token) dispatches `loggedOut`; a retry that fails again returns its error without another refresh
- `tokenRefreshed` keeps the old refresh token when the server sends none; `loggedOut` clears both tokens

## Files to edit

- `src/app/base-query.ts`
- `src/features/auth/auth-slice.ts`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
