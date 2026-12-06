import type { ReactElement } from 'react';

import { useRates } from '../queries/dashboard-queries';

export function RatesWidget(): ReactElement {
  const { data, isLoading, isFetching, isPending, fetchStatus } = useRates();

  return (
    <section aria-label="Rates">
      <h2>Rates</h2>
      {fetchStatus === 'paused' ? <p className="muted">Waiting for network…</p> : null}
      {isLoading ? <p>Loading rates…</p> : null}
      {isFetching && !isPending ? <p className="muted">Refreshing…</p> : null}
      {data ? (
        <p>
          USD {data.usd} · EUR {data.eur}
        </p>
      ) : null}
    </section>
  );
}
