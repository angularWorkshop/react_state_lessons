import type { ReactElement } from 'react';

import { useNews, useProfile, useReport } from '../queries/dashboard-queries';

export function ProfileWidget(): ReactElement {
  const { data, isPending } = useProfile();

  return (
    <section aria-label="Profile">
      <h2>Profile</h2>
      {isPending ? <p>Loading profile…</p> : null}
      {data ? <p>{`${data.name}, ${data.role}`}</p> : null}
    </section>
  );
}

export function NewsWidget(): ReactElement {
  const { data, isPending } = useNews();

  return (
    <section aria-label="News">
      <h2>News</h2>
      {isPending ? <p>Loading news…</p> : null}
      <ul>
        {data?.map((title) => (
          <li key={title}>{title}</li>
        ))}
      </ul>
    </section>
  );
}

export function ReportPanel(): ReactElement {
  const { data, isPending } = useReport();

  return (
    <section aria-label="Report">
      <h2>Report</h2>
      {isPending ? <p>Loading report…</p> : null}
      {data ? <p>{`${data.rows} rows, ${data.generatedAt}`}</p> : null}
    </section>
  );
}
