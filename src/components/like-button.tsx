import { useState, type ReactElement } from 'react';

import { chatApi, type LikeUpdate, type Message } from '../api/chat-api';

interface LikeButtonProps {
  message: Message;
  onSaved: (update: LikeUpdate) => void;
}

// TODO: the heart reacts only after the server answers. Make it optimistic with useOptimistic:
//   - the counter and aria-pressed change on click, before the server answers;
//   - a second click while the first request is still running must undo the first one;
//   - if the server fails, the value goes back and `Could not save the like` is shown;
//   - React warns when an optimistic update happens outside a transition or action.
export function LikeButton({ message, onSaved }: LikeButtonProps): ReactElement {
  const [error, setError] = useState<string | null>(null);

  async function toggle(): Promise<void> {
    setError(null);
    try {
      const saved = await chatApi.setLike(message.id, !message.liked);
      onSaved(saved);
    } catch {
      setError('Could not save the like');
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Like: ${message.text}`}
        aria-pressed={message.liked}
        onClick={() => void toggle()}
      >
        ♥ {message.likes}
      </button>
      {error ? <span className="error"> {error}</span> : null}
    </>
  );
}
