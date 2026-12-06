import { useAtom } from 'jotai';
import type { ReactElement } from 'react';

import { celsiusAtom, readingsAtom } from '../atoms';

// TODO: this button works, but it subscribes to the temperature and to the list,
// so it re-renders on every keystroke. Saving is an action: move it into saveReadingAtom
// and take only the setter here.
export function SaveButton(): ReactElement {
  const [celsius] = useAtom(celsiusAtom);
  const [readings, setReadings] = useAtom(readingsAtom);

  return (
    <button type="button" onClick={() => setReadings([...readings, celsius])}>
      Save reading
    </button>
  );
}
