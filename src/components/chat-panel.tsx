import { useState, type ReactElement } from 'react';

import type { Contact } from '../contacts';

export interface ChatPanelProps {
  contact: Contact;
  messages: string[];
  onSend: (text: string) => void;
}

// Only the draft is local. Messages belong to the parent: this component is reset
// every time the contact changes, and the history must survive that.
export function ChatPanel({ contact, messages, onSend }: ChatPanelProps): ReactElement {
  const [draft, setDraft] = useState('');
  const text = draft.trim();

  function send(): void {
    onSend(text);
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
      <button type="button" onClick={send} disabled={text === ''}>
        Send
      </button>
    </section>
  );
}
