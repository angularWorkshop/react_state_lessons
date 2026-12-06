import { createSelector, lruMemoize } from '@reduxjs/toolkit';
import { shallowEqual } from 'react-redux';

import type { RootState } from '../../app/store';
import type { Task } from './tasks-slice';

export const selectTasks = (state: RootState) => state.tasks.items;

// TODO: return the task with this id from the state (or undefined). Does it need createSelector?
export const selectTaskById = (_state: RootState, _id: string): Task | undefined => undefined;

// TODO: a shared parametric selector built with createSelector.
//       The second argument (projectId) reaches every input selector.
export const selectTasksByProject = (state: RootState, projectId: string): Task[] =>
  selectTasks(state).filter((task) => task.projectId === projectId);

// TODO: a factory. Every call must return a NEW memoized selector (state, projectId) => Task[]
//       that keeps returning the same array while the tasks of its project stay the same.
//       Hint: createSelector(..., { memoize: lruMemoize, memoizeOptions: { resultEqualityCheck: shallowEqual } })
export const makeSelectProjectTasks = () => selectTasksByProject;

export interface ProjectStats {
  total: number;
  done: number;
  hoursLeft: number;
}

// TODO: a factory of (state, projectId) => ProjectStats.
//       hoursLeft is the sum of estimates of unfinished tasks.
//       The object must stay the same while the tasks of the project stay the same.
export const makeSelectProjectStats = () => (_state: RootState, _projectId: string): ProjectStats => ({
  total: 0,
  done: 0,
  hoursLeft: 0,
});

