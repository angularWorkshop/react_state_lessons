import { useMutation, useQueryClient } from '@tanstack/react-query';

import { todoKeys, todoMutationKeys, todosApi, type Todo, type ToggleVariables } from '../api/todos';

export function useToggleTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: todoMutationKeys.toggle,
    mutationFn: ({ id, done }: ToggleVariables) => todosApi.setDone(id, done),

    onMutate: async ({ id, done }) => {
      // A refetch that is already running would bring back the old list and overwrite
      // the optimistic change. Cancel it first.
      await queryClient.cancelQueries({ queryKey: todoKeys.list() });

      // Snapshot only the item we change: another toggle may be in flight for another item.
      const previous = queryClient.getQueryData<Todo[]>(todoKeys.list())?.find((todo) => todo.id === id);

      queryClient.setQueryData<Todo[]>(todoKeys.list(), (todos) =>
        todos?.map((todo) => (todo.id === id ? { ...todo, done } : todo)),
      );

      return { previous };
    },

    onError: (_error, { id }, snapshot) => {
      const previous = snapshot?.previous;
      if (!previous) return;
      // Roll back this item only. Restoring the whole list snapshot would also erase
      // optimistic changes of other mutations that are still running.
      queryClient.setQueryData<Todo[]>(todoKeys.list(), (todos) =>
        todos?.map((todo) => (todo.id === id ? previous : todo)),
      );
    },

    onSettled: () => {
      // While other toggles are running, a refetch would return a server state without them
      // and the UI would flicker. The last mutation to settle refreshes the list.
      // The promise is not returned: the item is unlocked (and an error shown) right away,
      // the list refreshes in the background.
      if (queryClient.isMutating({ mutationKey: todoMutationKeys.toggle }) === 1) {
        void queryClient.invalidateQueries({ queryKey: todoKeys.list() });
      }
    },
  });
}
