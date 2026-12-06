import type { ReactElement } from 'react';

import { useRates } from '../queries/dashboard-queries';

export function RatesWidget(): ReactElement {
  const { data, isPending } = useRates();

  // TODO: distinguish three states:
  //   - mounted offline: the request is paused, show "Waiting for network…" and not "Loading rates…";
  //   - first load: "Loading rates…";
  //   - background refetch: keep the numbers on screen and add "Refreshing…".
  return (
    <section aria-label="Rates">
      <h2>Rates</h2>
      {isPending ? <p>Loading rates…</p> : null}
      {data ? (
        <p>
          USD {data.usd} · EUR {data.eur}
        </p>
      ) : null}
    </section>
  );
}
