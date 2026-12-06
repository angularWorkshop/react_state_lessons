import type { ReactElement } from 'react';

import { useGetContactQuery } from '../services/contacts-api';
import { ContactEditor } from './contact-forms';

export function ContactCard({ id }: { id: number }): ReactElement {
  const { currentData: contact } = useGetContactQuery(id);

  if (!contact) return <p>Loading contact…</p>;

  return (
    <article aria-label="Contact card">
      <h2>{contact.name}</h2>
      <p>{contact.email}</p>
      <p className="muted">Revision {contact.revision}</p>
      {/* A new revision from the server remounts the form with the saved values. */}
      <ContactEditor key={`${contact.id}-${contact.revision}`} contact={contact} />
    </article>
  );
}
