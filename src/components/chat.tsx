import { startTransition, useOptimistic, useState, type ReactElement } from 'react';

import { chatApi, INITIAL_MESSAGES, type LikeUpdate, type Message } from '../api/chat-api';
import { LikeButton } from './like-button';

let pendingSeq = 0;

export function Chat(): ReactElement {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [error, setError] = useState<string | null>(null);

  // While an action runs, optimisticMessages = messages + pending ones.
  // When every running action ends, React drops this layer and shows the real `messages`.
  const [optimisticMessages, addOptimisticMessage] = useOptimistic(messages, (current, pending: Message) => [
    ...current,
    pending,
  ]);

  async function sendAction(formData: FormData): Promise<void> {
    const text = String(formData.get('text') ?? '').trim();
    if (!text) return;

    setError(null);
    // The text is not unique (people send "ok" twice), so the key needs its own counter.
    addOptimisticMessage({ id: `pending-${++pendingSeq}`, text, likes: 0, liked: false, pending: true });

    try {
      const saved = await chatApi.sendMessage(text);
      // After `await` we are outside the action, so the update is wrapped again.
      startTransition(() => setMessages((current) => [...current, saved]));
    } catch (reason) {
      // Nothing to roll back by hand: the optimistic message disappears when the action ends.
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
        {optimisticMessages.map((message) => (
          <li key={message.id}>
            {message.text}
            {message.pending ? (
              <span className="muted"> Sending…</span>
            ) : (
              <> <LikeButton message={message} onSaved={handleLikeSaved} /></>
            )}
          </li>
        ))}
      </ul>

      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}

      {/* A form action resets uncontrolled inputs after it finishes. */}
      <form className="row" action={sendAction}>
        <input name="text" aria-label="Message" autoComplete="off" />
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
