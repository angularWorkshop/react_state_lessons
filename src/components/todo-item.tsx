import type { ReactElement } from 'react';

import type { Todo } from '../api/todos';
import { useToggleTodo } from '../hooks/use-toggle-todo';

interface TodoItemProps {
  todo: Todo;
}

export function TodoItem({ todo }: TodoItemProps): ReactElement {
  const toggle = useToggleTodo();

  // TODO: while this item's toggle is pending, disable the checkbox and set aria-busy on <li>.
  // On error show <span role="alert"> Could not update "<title>"</span> inside the item.
  return (
    <li>
      <label>
        <input type="checkbox" checked={todo.done} onChange={() => toggle.mutate({ id: todo.id, done: !todo.done })} />
        {todo.title}
      </label>
    </li>
  );
}
