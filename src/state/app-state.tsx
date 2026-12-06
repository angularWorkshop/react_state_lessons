import { createContext, useCallback, useContext, useMemo, useState, type ReactElement, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

export interface User {
  name: string;
}

export interface ThemeValue {
  theme: Theme;
  toggleTheme: () => void;
}

export interface SessionValue {
  user: User | null;
  signOut: () => void;
}

export interface InboxActions {
  pushMessage: () => void;
  markAllRead: () => void;
}

// One context per kind of data: what changes together lives together.
// The default is null, so a component outside the provider fails loudly instead of reading stale defaults.
const ThemeContext = createContext<ThemeValue | null>(null);
const SessionContext = createContext<SessionValue | null>(null);
const UnreadContext = createContext<number | null>(null);
const InboxActionsContext = createContext<InboxActions | null>(null);

export const DEFAULT_USER: User = { name: 'Anna' };

export function AppStateProvider({ children }: { children: ReactNode }): ReactElement {
  const [theme, setTheme] = useState<Theme>('light');
  const [user, setUser] = useState<User | null>(DEFAULT_USER);
  const [unread, setUnread] = useState(0);

  const toggleTheme = useCallback(() => setTheme((current) => (current === 'light' ? 'dark' : 'light')), []);
  const signOut = useCallback(() => setUser(null), []);

  const themeValue = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  const sessionValue = useMemo(() => ({ user, signOut }), [user, signOut]);
  const inboxActions = useMemo<InboxActions>(
    () => ({
      pushMessage: () => setUnread((count) => count + 1),
      markAllRead: () => setUnread(0),
    }),
    [],
  );

  return (
    <ThemeContext.Provider value={themeValue}>
      <SessionContext.Provider value={sessionValue}>
        <InboxActionsContext.Provider value={inboxActions}>
          <UnreadContext.Provider value={unread}>{children}</UnreadContext.Provider>
        </InboxActionsContext.Provider>
      </SessionContext.Provider>
    </ThemeContext.Provider>
  );
}

function useRequired<T>(value: T | null, hook: string): T {
  if (value === null) {
    throw new Error(`${hook} must be used inside <AppStateProvider>`);
  }
  return value;
}

export function useTheme(): ThemeValue {
  return useRequired(useContext(ThemeContext), 'useTheme');
}

export function useSession(): SessionValue {
  return useRequired(useContext(SessionContext), 'useSession');
}

export function useUnreadCount(): number {
  return useRequired(useContext(UnreadContext), 'useUnreadCount');
}

export function useInboxActions(): InboxActions {
  return useRequired(useContext(InboxActionsContext), 'useInboxActions');
}
