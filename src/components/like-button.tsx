import { startTransition, useOptimistic, useState, type ReactElement } from 'react';

import { chatApi, type LikeUpdate, type Message } from '../api/chat-api';

interface LikeButtonProps {
  message: Message;
  onSaved: (update: LikeUpdate) => void;
}

export function LikeButton({ message, onSaved }: LikeButtonProps): ReactElement {
  const [error, setError] = useState<string | null>(null);

  // The reducer gets the current optimistic value, so a second click before the server
  // answers is applied on top of the first one, not on top of the stale props.
  const [optimistic, setOptimistic] = useOptimistic(
    { liked: message.liked, likes: message.likes },
    (current, liked: boolean) => ({ liked, likes: current.likes + (liked ? 1 : -1) }),
  );

  function toggle(): void {
    const next = !optimistic.liked;
    // An optimistic update outside a transition is rolled back on the very next render.
    startTransition(async () => {
      setError(null);
      setOptimistic(next);
      try {
        const saved = await chatApi.setLike(message.id, next);
        startTransition(() => onSaved(saved));
      } catch {
        setError('Could not save the like');
      }
    });
  }

  return (
    <>
      <button type="button" aria-label={`Like: ${message.text}`} aria-pressed={optimistic.liked} onClick={toggle}>
        ♥ {optimistic.likes}
      </button>
      {error ? <span className="error"> {error}</span> : null}
    </>
  );
}
