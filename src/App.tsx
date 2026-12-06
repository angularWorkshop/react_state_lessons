import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { ContactCard } from './components/contact-card';
import { NewContactForm } from './components/contact-forms';
import { installDemoBackend } from './server/contacts-backend';
import { useGetContactsQuery } from './services/contacts-api';

if (import.meta.env.MODE !== 'test') installDemoBackend();

function ContactList({ onOpen }: { onOpen: (id: number) => void }): ReactElement {
  const { data: contacts, isLoading } = useGetContactsQuery();
  if (isLoading) return <p>Loading contacts…</p>;
  return (
    <ul aria-label="Contacts">
      {contacts?.map((contact) => (
        <li key={contact.id}>
          <button type="button" onClick={() => onOpen(contact.id)}>
            {contact.name}
          </button>{' '}
          <span className="muted">{contact.email}</span>
        </li>
      ))}
    </ul>
  );
}

export function App(): ReactElement {
  const [store] = useState(makeStore);
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Contacts</h1>
        <ContactList onOpen={setOpenId} />
        <NewContactForm onCreated={setOpenId} />
        {openId === null ? null : <ContactCard id={openId} />}
      </main>
    </Provider>
  );
}
