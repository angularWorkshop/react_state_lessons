import type { ReactElement } from 'react';

import { DraftForm } from './components/draft-form';

export function App({ tabId }: { tabId?: string }): ReactElement {
  return (
    <main className="page">
      <h1>New post</h1>
      <DraftForm tabId={tabId} />
    </main>
  );
}
