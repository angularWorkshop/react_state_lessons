import { useState, type ReactElement } from 'react';

import type { Contact } from '../contacts';

export interface ChatPanelProps {
  contact: Contact;
  messages: string[];
  onSend: (text: string) => void;
}

// TODO: once Messenger resets this panel for every contact, anything stored here
// disappears on a switch. Decide what belongs here and what belongs to the parent.
export function ChatPanel({ contact }: ChatPanelProps): ReactElement {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<string[]>([]);

  function send(): void {
    setMessages([...messages, draft]);
    setDraft('');
  }

  return (
    <section aria-label="Chat">
      {messages.length === 0 ? (
        <p className="muted">No messages yet</p>
      ) : (
        <ul aria-label="Messages">
          {messages.map((message, index) => (
            <li key={index}>{message}</li>
          ))}
        </ul>
      )}
      <textarea
        aria-label={`Message to ${contact.name}`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <button type="button" onClick={send}>
        Send
      </button>
    </section>
  );
}
