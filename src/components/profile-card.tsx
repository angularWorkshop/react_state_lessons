import { useState, type ReactElement } from 'react';

import type { Contact } from '../contacts';

export interface ProfileCardProps {
  contact: Contact;
  onSave: (nickname: string) => void;
}

// The input starts from contact.nickname once, on mount. To show another contact,
// the parent has to give this component a new identity (a key).
export function ProfileCard({ contact, onSave }: ProfileCardProps): ReactElement {
  const [nickname, setNickname] = useState(contact.nickname);

  return (
    <section aria-label="Profile" className="row">
      <span>Editing {contact.name}</span>
      <input aria-label="Nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} />
      <button type="button" onClick={() => onSave(nickname.trim())} disabled={nickname.trim() === ''}>
        Save nickname
      </button>
    </section>
  );
}
