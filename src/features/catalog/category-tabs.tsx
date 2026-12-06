import type { ReactElement } from 'react';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectCategories, selectCategory } from './catalog-selectors';
import { categorySelected } from './catalog-slice';

export function CategoryTabs(): ReactElement {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(selectCategories);
  const current = useAppSelector(selectCategory);

  return (
    <div className="row" role="group" aria-label="Categories">
      {['all', ...categories].map((category) => (
        <button key={category} type="button" aria-pressed={current === category} onClick={() => dispatch(categorySelected(category))}>
          {category}
        </button>
      ))}
    </div>
  );
}
