import { createSelector, lruMemoize } from '@reduxjs/toolkit';
import { shallowEqual } from 'react-redux';

import type { RootState } from '../../app/store';

export const selectTasks = (state: RootState) => state.tasks.items;

// Returns an object that already lives in the state: no memoization needed.
export const selectTaskById = (state: RootState, id: string) => state.tasks.items.find((task) => task.id === id);

// A shared parametric selector. The extra argument reaches every input selector.
export const selectTasksByProject = createSelector(
  [selectTasks, (_state: RootState, projectId: string) => projectId],
  (tasks, projectId) => tasks.filter((task) => task.projectId === projectId),
);

// A factory: every call creates a selector with its own one-slot cache.
// resultEqualityCheck compares with the last result OF THIS INSTANCE, so each column keeps its array
// while other projects change.
export const makeSelectProjectTasks = () =>
  createSelector(
    [selectTasks, (_state: RootState, projectId: string) => projectId],
    (tasks, projectId) => tasks.filter((task) => task.projectId === projectId),
    { memoize: lruMemoize, memoizeOptions: { resultEqualityCheck: shallowEqual } },
  );

export interface ProjectStats {
  total: number;
  done: number;
  hoursLeft: number;
}

export const makeSelectProjectStats = () => {
  const selectProjectTasks = makeSelectProjectTasks();
  return createSelector([selectProjectTasks], (tasks): ProjectStats => ({
    total: tasks.length,
    done: tasks.filter((task) => task.done).length,
    hoursLeft: tasks.filter((task) => !task.done).reduce((sum, task) => sum + task.estimate, 0),
  }));
};
