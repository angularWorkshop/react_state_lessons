import type { ReactElement } from 'react';

import { countRender } from '../debug/render-counter';
import { useInboxActions, useSession, useTheme, useUnreadCount } from '../state/app-state';

export function ThemeToggle(): ReactElement {
  countRender('ThemeToggle');
  const { theme, toggleTheme } = useTheme();

  return (
    <button type="button" aria-pressed={theme === 'dark'} onClick={toggleTheme}>
      Toggle theme
    </button>
  );
}

export function UserBadge(): ReactElement {
  countRender('UserBadge');
  const { user, signOut } = useSession();

  if (!user) {
    return <span className="muted">Guest</span>;
  }

  return (
    <span className="row">
      Signed in as {user.name}
      <button type="button" onClick={signOut}>
        Sign out
      </button>
    </span>
  );
}

export function NotificationBell(): ReactElement {
  countRender('NotificationBell');
  const unread = useUnreadCount();
  const { markAllRead } = useInboxActions();

  return (
    <span className="row">
      Unread: {unread}
      <button type="button" onClick={markAllRead} disabled={unread === 0}>
        Mark all read
      </button>
    </span>
  );
}

export function Header(): ReactElement {
  countRender('Header');

  return (
    <header className="row">
      <ThemeToggle />
      <UserBadge />
      <NotificationBell />
    </header>
  );
}
