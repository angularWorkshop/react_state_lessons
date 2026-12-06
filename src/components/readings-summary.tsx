import { useAtomValue, useSetAtom } from 'jotai';
import type { ReactElement } from 'react';

import { averageAtom, clearReadingsAtom, rangeAtom, readingsAtom } from '../atoms';

export function ReadingsSummary(): ReactElement {
  const count = useAtomValue(readingsAtom).length;
  const average = useAtomValue(averageAtom);
  const range = useAtomValue(rangeAtom);
  const clearReadings = useSetAtom(clearReadingsAtom);

  return (
    <section>
      <p>Readings: {count}</p>
      <p>{average === null ? 'No readings yet' : `Average: ${average.toFixed(1)} °C`}</p>
      {range && (
        <p>
          Range: {range.min.toFixed(1)} … {range.max.toFixed(1)} °C
        </p>
      )}
      <button type="button" disabled={count === 0} onClick={() => clearReadings()}>
        Clear readings
      </button>
    </section>
  );
}
