import type { ReactElement } from 'react';

import { useGetInvoicesQuery, useGetMeQuery, useGetNotificationsQuery } from '../services/account-api';

export function Dashboard(): ReactElement {
  const me = useGetMeQuery();
  const invoices = useGetInvoicesQuery();
  const notifications = useGetNotificationsQuery();

  return (
    <section>
      <p>{me.data ? `Signed in as ${me.data.name}` : me.isError ? 'Could not load profile' : 'Loading profile…'}</p>
      <p>
        {invoices.data
          ? `Invoices: ${invoices.data.length}`
          : invoices.isError
            ? 'Could not load invoices'
            : 'Loading invoices…'}
      </p>
      <p>
        {notifications.data
          ? `Notifications: ${notifications.data.unread}`
          : notifications.isError
            ? 'Could not load notifications'
            : 'Loading notifications…'}
      </p>
    </section>
  );
}
