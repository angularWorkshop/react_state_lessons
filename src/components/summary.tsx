import { useAtomValue } from 'jotai';
import type { ReactElement } from 'react';

import { statsAtom } from '../list-atoms';

export function Summary(): ReactElement {
  const { total, done, qty } = useAtomValue(statsAtom);
  return (
    <p>
      Done: {done} / {total} · Total qty: {qty}
    </p>
  );
}
