import { useRef, useState, type Dispatch, type FormEvent, type ReactElement } from 'react';

import type { FeedAction } from '../feed/feed-reducer';
import type { NormalizedFeed } from '../feed/types';

interface CommentFormProps {
  feed: NormalizedFeed;
  dispatch: Dispatch<FeedAction>;
}

const CURRENT_USER_ID = 'u1';

export function CommentForm({ feed, dispatch }: CommentFormProps): ReactElement {
  const [postId, setPostId] = useState('p1');
  const [text, setText] = useState('');
  const nextId = useRef(1);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    dispatch({
      type: 'commentAdded',
      comment: { id: `new-${nextId.current++}`, postId, authorId: CURRENT_USER_ID, text },
    });
    setText('');
  };

  return (
    <form className="row" onSubmit={submit}>
      <label>
        Post{' '}
        <select value={postId} onChange={(event) => setPostId(event.target.value)}>
          {feed.posts.allIds.map((id) => (
            <option key={id} value={id}>
              {feed.posts.byId[id]?.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Comment <input value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <button type="submit">Add comment</button>
    </form>
  );
}
