import { useEffect, type ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { AddUserForm } from './add-user-form';
import { deleteUser, fetchUsers } from './users-thunks';

export function UsersPage(): ReactElement {
  const dispatch = useAppDispatch();
  const { items, status, error, deletingIds, deleteErrors } = useAppSelector((state) => state.users);

  useEffect(() => {
    if (status === 'idle') void dispatch(fetchUsers());
  }, [status, dispatch]);

  return (
    <section>
      <AddUserForm />
      {status === 'loading' && <p className="muted">Loading users…</p>}
      {status === 'failed' && (
        <div role="alert" className="row error">
          <span>Could not load users: {error}</span>
          <button type="button" onClick={() => void dispatch(fetchUsers())}>
            Retry
          </button>
        </div>
      )}
      <ul aria-label="Users">
        {items.map((user) => (
          <li key={user.id} className="row">
            <span>{user.name}</span>
            <button
              type="button"
              aria-label={`Delete ${user.name}`}
              disabled={deletingIds.includes(user.id)}
              onClick={() => void dispatch(deleteUser(user.id))}
            >
              Delete
            </button>
            {deleteErrors[user.id] && <span className="error">{deleteErrors[user.id]}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
