import { useState, type FormEvent, type ReactElement } from 'react';

import type { Contact } from '../server/contacts-backend';
import { useCreateContactMutation, useUpdateContactMutation } from '../services/contacts-api';

/** The server sends `{ message }` for validation errors; anything else gets a generic text. */
export function saveErrorMessage(error: unknown): string {
  const data = (error as { data?: { message?: unknown } } | undefined)?.data;
  return typeof data?.message === 'string' ? data.message : 'Could not save';
}

export function ContactEditor({ contact }: { contact: Contact }): ReactElement {
  const [updateContact, { isLoading: isSaving }] = useUpdateContactMutation();
  const [name, setName] = useState(contact.name);
  const [email, setEmail] = useState(contact.email);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    try {
      await updateContact({ id: contact.id, name, email }).unwrap();
    } catch (caught) {
      setError(saveErrorMessage(caught));
    }
  }

  return (
    <form className="row" onSubmit={handleSubmit}>
      <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <input aria-label="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <button type="submit" disabled={isSaving}>
        {isSaving ? 'Saving…' : 'Save'}
      </button>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function NewContactForm({ onCreated }: { onCreated: (id: number) => void }): ReactElement {
  const [createContact, { isLoading }] = useCreateContactMutation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    try {
      const created = await createContact({ name, email }).unwrap();
      setName('');
      setEmail('');
      onCreated(created.id);
    } catch (caught) {
      setError(saveErrorMessage(caught));
    }
  }

  return (
    <form className="row" onSubmit={handleSubmit} aria-label="New contact">
      <input aria-label="New name" value={name} onChange={(event) => setName(event.target.value)} />
      <input aria-label="New email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Creating…' : 'Create'}
      </button>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
