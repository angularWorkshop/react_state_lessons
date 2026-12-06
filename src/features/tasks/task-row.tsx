import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectTaskById } from './task-selectors';
import { taskToggled } from './tasks-slice';

export function TaskRow({ id }: { id: string }): ReactElement | null {
  const dispatch = useAppDispatch();
  const task = useAppSelector((state) => selectTaskById(state, id));
  if (!task) return null;

  return (
    <li>
      <label>
        <input type="checkbox" checked={task.done} onChange={() => dispatch(taskToggled(task.id))} />
        {task.title} ({task.estimate}h)
      </label>
    </li>
  );
}
