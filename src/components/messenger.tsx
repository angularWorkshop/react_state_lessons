import { useState, type ReactElement } from 'react';

import { INITIAL_CONTACTS, type Contact } from '../contacts';
import { ChatPanel } from './chat-panel';
import { ProfileCard } from './profile-card';

// TODO: switch from Alice to Bob and the draft for Alice is still there,
// and so is Alice's nickname in the profile form. Give the panels a reason to start over
// when (and only when) the contact changes. Messages must survive the switch.
export function Messenger(): ReactElement {
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [selectedId, setSelectedId] = useState(INITIAL_CONTACTS[0]!.id);

  const selected = contacts.find((contact) => contact.id === selectedId) ?? contacts[0]!;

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
      <ChatPanel contact={selected} messages={[]} onSend={() => undefined} />
      <ProfileCard contact={selected} onSave={saveNickname} />
    </section>
  );
}
