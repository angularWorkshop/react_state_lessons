import { createAction } from '@reduxjs/toolkit';

// An action that belongs to no slice. Every slice that should react to it adds a case in extraReducers.
// It lives in its own file, so slices can import it without importing each other (no circular imports).
export const appReset = createAction('app/reset');
