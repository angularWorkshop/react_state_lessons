import type { ReactElement } from 'react';

import { selectAuthorStats } from '../selectors/feed-selectors';
import { useFeedSelector } from '../store/use-feed-selector';

interface AuthorFilterProps {
  value: string;
  onChange: (authorId: string) => void;
}

export function AuthorFilter({ value, onChange }: AuthorFilterProps): ReactElement {
  const stats = useFeedSelector(selectAuthorStats);

  return (
    <div className="row">
      <label>
        Author{' '}
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">All authors</option>
          {stats.map((stat) => (
            <option key={stat.id} value={stat.id}>
              {stat.name} ({stat.postCount})
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
