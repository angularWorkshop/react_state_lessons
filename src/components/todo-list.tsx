import { useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { todoKeys, todosApi } from '../api/todos';
import { TodoItem } from './todo-item';

export function TodoList(): ReactElement {
  const { data, isPending, isError } = useQuery({
    queryKey: todoKeys.list(),
    queryFn: () => todosApi.list(),
  });

  // TODO: while N toggles are running, show "Saving: N" above the list (useIsMutating).

  if (isPending) return <p>Loading todos…</p>;
  if (isError) return <p className="error">Could not load todos</p>;

  return (
    <section>
      <ul aria-label="Todos">
        {data.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </ul>
    </section>
  );
}
