import { useSetAtom } from 'jotai';
import type { ReactElement } from 'react';

import { saveReadingAtom } from '../atoms';

export function SaveButton(): ReactElement {
  // useSetAtom does not subscribe to any value: the button never re-renders.
  const saveReading = useSetAtom(saveReadingAtom);

  return (
    <button type="button" onClick={() => saveReading()}>
      Save reading
    </button>
  );
}
