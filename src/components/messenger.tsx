import { Fragment, useState, type ReactElement } from 'react';

import { INITIAL_CONTACTS, type Contact } from '../contacts';
import { ChatPanel } from './chat-panel';
import { ProfileCard } from './profile-card';

export function Messenger(): ReactElement {
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [selectedId, setSelectedId] = useState(INITIAL_CONTACTS[0]!.id);
  const [messages, setMessages] = useState<Record<string, string[]>>({});

  const selected = contacts.find((contact) => contact.id === selectedId) ?? contacts[0]!;

  function send(text: string): void {
    setMessages((current) => ({ ...current, [selected.id]: [...(current[selected.id] ?? []), text] }));
  }

  function saveNickname(nickname: string): void {
    setContacts((current) =>
      current.map((contact) => (contact.id === selected.id ? { ...contact, nickname } : contact)),
    );
  }

  return (
    <section aria-label="Messenger" className="card">
      <h1>Messenger</h1>
      <nav aria-label="Contacts" className="row">
        {contacts.map((contact) => (
          <span key={contact.id}>
            <button
              type="button"
              aria-pressed={contact.id === selected.id}
              onClick={() => setSelectedId(contact.id)}
            >
              {contact.name}
            </button>{' '}
            <span className="muted">@{contact.nickname}</span>
          </span>
        ))}
      </nav>
      {/* key = contact id: a new contact means a new chat and a new form, the same contact keeps them.
          One keyed Fragment, because two siblings with the same key would collide. */}
      <Fragment key={selected.id}>
        <ChatPanel contact={selected} messages={messages[selected.id] ?? []} onSend={send} />
        <ProfileCard contact={selected} onSave={saveNickname} />
      </Fragment>
    </section>
  );
}
