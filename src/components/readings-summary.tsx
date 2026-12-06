import { useAtom } from 'jotai';
import type { ReactElement } from 'react';

import { readingsAtom } from '../atoms';

// TODO: show the average and the range through averageAtom and rangeAtom
// (do not recompute them here), and add the "Clear readings" button.
export function ReadingsSummary(): ReactElement {
  const [readings] = useAtom(readingsAtom);

  return (
    <section>
      <p>Readings: {readings.length}</p>
      <p>No readings yet</p>
    </section>
  );
}
