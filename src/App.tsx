import { useState, type ReactElement } from 'react';
import { Provider } from 'react-redux';

import { makeStore } from './app/store';
import { MemberBadge } from './components/member-badge';
import { RoleList } from './components/role-list';
import { TeamTable } from './components/team-table';
import { installDemoBackend } from './server/team-backend';

if (import.meta.env.MODE !== 'test') installDemoBackend();

export function App(): ReactElement {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <main className="page">
        <h1>Team</h1>
        <p>
          On call: <MemberBadge id={2} />
        </p>
        <TeamTable />
        <RoleList role="admin" />
        <RoleList role="editor" />
        <RoleList role="viewer" />
      </main>
    </Provider>
  );
}
