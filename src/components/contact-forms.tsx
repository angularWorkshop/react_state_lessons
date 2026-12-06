import { useState, type FormEvent, type ReactElement } from 'react';

import type { Contact } from '../server/contacts-backend';
import { useCreateContactMutation, useUpdateContactMutation } from '../services/contacts-api';

// TODO: both forms ignore failures and give no feedback while saving.
// Show the server message (or "Could not save"), keep what the user typed on failure,
// and switch the buttons to "Saving…" / "Creating…" while the request is in flight.

export function ContactEditor({ contact }: { contact: Contact }): ReactElement {
  const [updateContact] = useUpdateContactMutation();
  const [name, setName] = useState(contact.name);
  const [email, setEmail] = useState(contact.email);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await updateContact({ id: contact.id, name, email });
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <input aria-label="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <button type="submit">Save</button>
    </form>
  );
}

export function NewContactForm({ onCreated }: { onCreated: (id: number) => void }): ReactElement {
  const [createContact] = useCreateContactMutation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const result = await createContact({ name, email });
    setName('');
    setEmail('');
    if (result.data) onCreated(result.data.id);
  }

  return (
    <form className="row" onSubmit={handleSubmit} aria-label="New contact">
      <input aria-label="New name" value={name} onChange={(event) => setName(event.target.value)} />
      <input aria-label="New email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <button type="submit">Create</button>
    </form>
  );
}
