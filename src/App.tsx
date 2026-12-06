import { useState, type ReactElement } from 'react';

import { AuthorFilter } from './components/author-filter';
import { PostList } from './components/post-list';

export function App(): ReactElement {
  const [authorId, setAuthorId] = useState('');

  return (
    <main className="page">
      <h1>Normalized feed: selectors</h1>
      <AuthorFilter value={authorId} onChange={setAuthorId} />
      <PostList authorId={authorId} />
    </main>
  );
}
