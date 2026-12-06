import { useState, type Dispatch, type FormEvent, type ReactElement } from 'react';

import type { FeedAction } from '../feed/feed-reducer';
import type { NormalizedFeed } from '../feed/types';

interface RenameFormProps {
  feed: NormalizedFeed;
  dispatch: Dispatch<FeedAction>;
}

export function RenameForm({ feed, dispatch }: RenameFormProps): ReactElement {
  const [userId, setUserId] = useState('u1');
  const [name, setName] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    dispatch({ type: 'userRenamed', userId, name });
    setName('');
  };

  return (
    <form className="row" onSubmit={submit}>
      <label>
        Author{' '}
        <select value={userId} onChange={(event) => setUserId(event.target.value)}>
          {feed.users.allIds.map((id) => (
            <option key={id} value={id}>
              {feed.users.byId[id]?.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        New name <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit">Rename</button>
    </form>
  );
}
