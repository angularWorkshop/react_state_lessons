import { useMutation, useQueryClient } from '@tanstack/react-query';

import { todoKeys, todosApi, type ToggleVariables } from '../api/todos';

// TODO: make the toggle optimistic.
//   - give the mutation a key (todoMutationKeys.toggle), so running toggles can be counted;
//   - onMutate: make sure a refetch already in flight cannot overwrite the change, remember
//     what you are about to change, update the cached list immutably and return the snapshot;
//   - onError: roll back. Several toggles can run at once: a failing one must not erase
//     the optimistic change of another;
//   - onSettled: bring the list back in sync with the server, but not while other toggles
//     are still running (the refetch would return a state without them).
export function useToggleTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, done }: ToggleVariables) => todosApi.setDone(id, done),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.list() }),
  });
}
