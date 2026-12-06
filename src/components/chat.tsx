import { useState, type FormEvent, type ReactElement } from 'react';

import { chatApi, INITIAL_MESSAGES, type LikeUpdate, type Message } from '../api/chat-api';
import { LikeButton } from './like-button';

// TODO: the user waits 600 ms after "Send" and sees nothing. Rewrite the chat on React 19 actions:
//   - <form action={sendAction}> instead of onSubmit and the controlled `draft`
//     (React clears uncontrolled inputs after a form action);
//   - useOptimistic(messages, reducer): the message appears at once with `pending: true`
//     and the `Sending…` label; pending messages get no LikeButton;
//   - two messages with the same text can be pending at the same time, so their keys must differ;
//   - on failure show `Could not send "<text>": <error.message>` and let React drop the optimistic message;
//   - remember what happens with updates after `await` inside an action.
export function Chat(): ReactElement {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setError(null);
    try {
      const saved = await chatApi.sendMessage(text);
      setMessages((current) => [...current, saved]);
      setDraft('');
    } catch (reason) {
      setError(`Could not send "${text}": ${(reason as Error).message}`);
    }
  }

  function handleLikeSaved(update: LikeUpdate): void {
    setMessages((current) =>
      current.map((message) => (message.id === update.id ? { ...message, ...update } : message)),
    );
  }

  return (
    <section>
      <ul aria-label="Messages">
        {messages.map((message) => (
          <li key={message.id}>
            {message.text} <LikeButton message={message} onSaved={handleLikeSaved} />
          </li>
        ))}
      </ul>

      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}

      <form className="row" onSubmit={(event) => void handleSubmit(event)}>
        <input
          name="text"
          aria-label="Message"
          autoComplete="off"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
