import { useIsMutating, useQuery } from '@tanstack/react-query';
import type { ReactElement } from 'react';

import { todoKeys, todoMutationKeys, todosApi } from '../api/todos';
import { TodoItem } from './todo-item';

export function TodoList(): ReactElement {
  const { data, isPending, isError } = useQuery({
    queryKey: todoKeys.list(),
    queryFn: () => todosApi.list(),
  });
  const saving = useIsMutating({ mutationKey: todoMutationKeys.toggle });

  if (isPending) return <p>Loading todos…</p>;
  if (isError) return <p className="error">Could not load todos</p>;

  return (
    <section>
      {saving > 0 ? <p className="muted">Saving: {saving}</p> : null}
      <ul aria-label="Todos">
        {data.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </ul>
    </section>
  );
}
