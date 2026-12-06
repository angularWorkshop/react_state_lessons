import type { ReactElement } from 'react';

import { countRender } from '../debug/render-counter';
import { useSearch } from '../state/search';

export function SearchBox(): ReactElement {
  countRender('SearchBox');
  const { query, setQuery } = useSearch();

  return (
    <label className="row">
      Search members
      <input value={query} onChange={(event) => setQuery(event.target.value)} />
    </label>
  );
}

export function MemberList(): ReactElement {
  countRender('MemberList');
  const { results } = useSearch();

  if (results.length === 0) {
    return <p className="muted">No members found</p>;
  }

  return (
    <ul aria-label="Members">
      {results.map((member) => (
        <li key={member.id}>
          {member.name}, {member.role}
        </li>
      ))}
    </ul>
  );
}

export function Directory(): ReactElement {
  countRender('Directory');

  return (
    <section aria-label="Directory">
      <SearchBox />
      <MemberList />
    </section>
  );
}
