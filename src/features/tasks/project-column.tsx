import type { ReactElement } from 'react';

import { useAppSelector } from '../../app/hooks';
import { makeSelectProjectStats, selectTasksByProject } from './task-selectors';
import { TaskRow } from './task-row';
import type { Project } from './tasks-slice';

interface ProjectColumnProps {
  project: Project;
  compact: boolean;
}

export function ProjectColumn({ project, compact }: ProjectColumnProps): ReactElement {
  // TODO: every column needs its OWN selector instances, created once per mounted component:
  //       useMemo(makeSelectProjectTasks, []) and useMemo(makeSelectProjectStats, []).
  //       The shared selectTasksByProject returns a new array whenever any task changes.
  const tasks = useAppSelector((state) => selectTasksByProject(state, project.id));
  const stats = useAppSelector((state) => makeSelectProjectStats()(state, project.id));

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
