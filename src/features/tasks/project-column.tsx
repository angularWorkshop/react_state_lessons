import { useMemo, type ReactElement } from 'react';

import { useAppSelector } from '../../app/hooks';
import { makeSelectProjectStats, makeSelectProjectTasks } from './task-selectors';
import { TaskRow } from './task-row';
import type { Project } from './tasks-slice';

interface ProjectColumnProps {
  project: Project;
  compact: boolean;
}

export function ProjectColumn({ project, compact }: ProjectColumnProps): ReactElement {
  // One selector instance per mounted column, created once.
  const selectProjectTasks = useMemo(makeSelectProjectTasks, []);
  const selectStats = useMemo(makeSelectProjectStats, []);

  const tasks = useAppSelector((state) => selectProjectTasks(state, project.id));
  const stats = useAppSelector((state) => selectStats(state, project.id));

  return (
    <section aria-label={project.name} className={compact ? 'compact' : undefined}>
      <h2>{project.name}</h2>
      <p data-testid={`stats-${project.id}`}>
        {stats.done}/{stats.total} done · {stats.hoursLeft}h left
      </p>
      {tasks.length === 0 ? (
        <p className="muted">No tasks</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <TaskRow key={task.id} id={task.id} />
          ))}
        </ul>
      )}
    </section>
  );
}
