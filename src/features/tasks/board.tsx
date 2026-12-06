import { useState, type FormEvent, type ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { compactToggled, noteChanged } from '../ui/ui-slice';
import { ProjectColumn } from './project-column';
import { PROJECTS, taskAdded } from './tasks-slice';

function BoardNote(): ReactElement {
  const dispatch = useAppDispatch();
  const note = useAppSelector((state) => state.ui.note);
  return <input aria-label="Board note" value={note} onChange={(event) => dispatch(noteChanged(event.target.value))} />;
}

function AddTaskForm(): ReactElement {
  const dispatch = useAppDispatch();
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(PROJECTS[0]!.id);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    dispatch(taskAdded({ projectId, title, estimate: 1 }));
    setTitle('');
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="Task title" value={title} onChange={(event) => setTitle(event.target.value)} />
      <select aria-label="Project" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
        {PROJECTS.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
      <button type="submit">Add task</button>
    </form>
  );
}

export function Board(): ReactElement {
  const dispatch = useAppDispatch();
  const compact = useAppSelector((state) => state.ui.compact);

  return (
    <>
      <div className="row">
        <BoardNote />
        <button type="button" aria-pressed={compact} onClick={() => dispatch(compactToggled())}>
          Compact
        </button>
      </div>
      <AddTaskForm />
      {PROJECTS.map((project) => (
        <ProjectColumn key={project.id} project={project} compact={compact} />
      ))}
    </>
  );
}
