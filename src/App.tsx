import type { ReactElement } from 'react';

import { ReviewForm } from './components/review-form';

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Review your stay</h1>
      <p className="muted">The server rejects already@reviewed.com, links in comments and any address at offline.test.</p>
      <ReviewForm />
    </main>
  );
}
