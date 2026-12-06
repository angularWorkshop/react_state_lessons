# Redux Toolkit: createAsyncThunk Statuses and Errors

Lesson branch for the EduTec course "State management in React".

## Goal

Load, add and delete users with createAsyncThunk: one status field, typed errors via rejectWithValue, per-item delete state and unwrap() in the form.

## Requirements

- `fetchUsers`, `addUser`, `deleteUser` check `response.ok` and reject with `rejectWithValue(ApiError)`; network errors end up in `action.error`
- `ApiError.message` comes from the JSON body or falls back to `statusText`
- `addUser` trims the name, rejects a blank name without a request and sends JSON
- the slice handles pending / fulfilled / rejected: `status`, `error`, `deletingIds`, `deleteErrors`; loaded users survive a failed reload
- `AddUserForm` uses `.unwrap()`: clears the field on success, keeps it and shows the error on failure

## Files to edit

- `src/features/users/users-thunks.ts`
- `src/features/users/users-slice.ts`
- `src/features/users/add-user-form.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
