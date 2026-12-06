import type { ReactElement } from 'react';

import type { Todo } from '../api/todos';
import { useToggleTodo } from '../hooks/use-toggle-todo';

interface TodoItemProps {
  todo: Todo;
}

// Every item has its own mutation observer, so pending and error states are per item.
export function TodoItem({ todo }: TodoItemProps): ReactElement {
  const toggle = useToggleTodo();

  return (
    <li aria-busy={toggle.isPending}>
      <label>
        <input
          type="checkbox"
          checked={todo.done}
          disabled={toggle.isPending}
          onChange={() => toggle.mutate({ id: todo.id, done: !todo.done })}
        />
        {todo.title}
      </label>
      {toggle.isError ? (
        <span role="alert" className="error">
          {` Could not update "${todo.title}"`}
        </span>
      ) : null}
    </li>
  );
}
