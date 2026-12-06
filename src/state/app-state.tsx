// TODO: the app works, but the React Profiler lights up like a Christmas tree:
// a new message, a theme switch or a keystroke re-renders components that show none of it.
// Find out why with the render counters and fix this file, src/state/search.tsx and src/App.tsx.
// Keep the exported hooks and their return types: components and tests rely on them.
import { createContext, useContext, useState, type ReactElement, type ReactNode } from 'react';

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

interface AppState extends ThemeValue, SessionValue, InboxActions {
  unread: number;
}

export const DEFAULT_USER: User = { name: 'Anna' };

const AppContext = createContext<AppState>({
  theme: 'light',
  toggleTheme: () => {},
  user: null,
  signOut: () => {},
  unread: 0,
  pushMessage: () => {},
  markAllRead: () => {},
});

export function AppStateProvider({ children }: { children: ReactNode }): ReactElement {
  const [theme, setTheme] = useState<Theme>('light');
  const [user, setUser] = useState<User | null>(DEFAULT_USER);
  const [unread, setUnread] = useState(0);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme: () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
        user,
        signOut: () => setUser(null),
        unread,
        pushMessage: () => setUnread((count) => count + 1),
        markAllRead: () => setUnread(0),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useTheme(): ThemeValue {
  const { theme, toggleTheme } = useContext(AppContext);
  return { theme, toggleTheme };
}

export function useSession(): SessionValue {
  const { user, signOut } = useContext(AppContext);
  return { user, signOut };
}

export function useUnreadCount(): number {
  return useContext(AppContext).unread;
}

export function useInboxActions(): InboxActions {
  const { pushMessage, markAllRead } = useContext(AppContext);
  return { pushMessage, markAllRead };
}
