import { fireEvent, render, screen } from '@testing-library/react';
import { memo, useState, type ReactElement } from 'react';

import { App } from '../../src/App';
import { getRenderCount, resetRenderCounts } from '../../src/debug/render-counter';
import {
  AppStateProvider,
  useInboxActions,
  useSession,
  useTheme,
  useUnreadCount,
  type InboxActions,
} from '../../src/state/app-state';

beforeEach(() => {
  resetRenderCounts();
});

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

function type(value: string): void {
  fireEvent.change(screen.getByRole('textbox', { name: 'Search members' }), { target: { value } });
}

/** Render counts of the given components, to compare before and after an action. */
function snapshot(...names: string[]): Record<string, number> {
  return Object.fromEntries(names.map((name) => [name, getRenderCount(name)]));
}

describe('Re-render storm — the app still works', () => {
  it('filters members and shows an empty state', () => {
    render(<App />);

    type('front');
    expect(screen.getByText('Anna Petrova, Frontend')).toBeInTheDocument();
    expect(screen.getByText('Ivan Orlov, Frontend')).toBeInTheDocument();
    expect(screen.queryByText('Boris Ivanov, Backend')).not.toBeInTheDocument();

    type('zzz');
    expect(screen.getByText('No members found')).toBeInTheDocument();
  });

  it('counts messages, marks them read and signs out', () => {
    render(<App />);

    click('Simulate message');
    click('Simulate message');
    expect(screen.getByText('Unread: 2')).toBeInTheDocument();

    click('Mark all read');
    expect(screen.getByText('Unread: 0')).toBeInTheDocument();

    click('Sign out');
    expect(screen.getByText('Guest')).toBeInTheDocument();
  });
});

describe('Re-render storm — provider placement', () => {
  it('the footer follows the theme', () => {
    render(<App />);
    expect(screen.getByText('Theme: light')).toBeInTheDocument();

    click('Toggle theme');

    expect(screen.getByRole('button', { name: 'Toggle theme' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Theme: dark')).toBeInTheDocument();
  });

  it('hooks throw outside the provider instead of returning defaults', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function ThemeOrphan(): ReactElement {
      useTheme();
      return <span />;
    }
    function InboxOrphan(): ReactElement {
      useInboxActions();
      return <span />;
    }

    expect(() => render(<ThemeOrphan />)).toThrow('useTheme must be used inside <AppStateProvider>');
    expect(() => render(<InboxOrphan />)).toThrow('useInboxActions must be used inside <AppStateProvider>');
  });

  it('typing re-renders only the search box and the list', () => {
    render(<App />);
    const quiet = ['Header', 'ThemeToggle', 'Sidebar', 'Directory', 'InboxSimulator', 'Footer'];
    const before = snapshot(...quiet, 'MemberList');

    type('a');
    type('an');
    type('ann');

    expect(snapshot(...quiet)).toEqual(Object.fromEntries(quiet.map((name) => [name, before[name]])));
    expect(getRenderCount('MemberList')).toBe(before.MemberList! + 3);
  });
});

describe('Re-render storm — one context per kind of data', () => {
  it('a new message re-renders the bell but not the theme toggle or the user badge', () => {
    render(<App />);
    const before = snapshot('ThemeToggle', 'UserBadge', 'NotificationBell');

    click('Simulate message');
    click('Simulate message');

    expect(screen.getByText('Unread: 2')).toBeInTheDocument();
    expect(getRenderCount('NotificationBell')).toBe(before.NotificationBell! + 2);
    expect(getRenderCount('ThemeToggle')).toBe(before.ThemeToggle);
    expect(getRenderCount('UserBadge')).toBe(before.UserBadge);
  });

  it('a theme switch does not re-render the user badge or the bell', () => {
    render(<App />);
    const before = snapshot('UserBadge', 'NotificationBell', 'SearchBox');

    click('Toggle theme');

    expect(snapshot('UserBadge', 'NotificationBell', 'SearchBox')).toEqual(before);
  });
});

describe('Re-render storm — state and actions apart', () => {
  it('the simulator that only sends messages does not re-render on new messages', () => {
    render(<App />);
    const before = getRenderCount('InboxSimulator');

    click('Simulate message');
    click('Simulate message');
    click('Mark all read');

    expect(getRenderCount('InboxSimulator')).toBe(before);
  });

  it('inbox actions keep their identity while the unread count changes', () => {
    const seen: InboxActions[] = [];
    function Probe(): ReactElement {
      useUnreadCount();
      const actions = useInboxActions();
      seen.push(actions);
      return (
        <button type="button" onClick={actions.pushMessage}>
          Push
        </button>
      );
    }

    render(
      <AppStateProvider>
        <Probe />
      </AppStateProvider>,
    );
    click('Push');
    click('Push');

    expect(seen.length).toBeGreaterThanOrEqual(3);
    expect(new Set(seen).size).toBe(1);
  });
});

describe('Re-render storm — stable values', () => {
  it('re-rendering the provider from above does not re-render memoized consumers', () => {
    const renders = { theme: 0, session: 0, unread: 0, actions: 0 };
    const ThemeProbe = memo(function ThemeProbe() {
      useTheme();
      renders.theme += 1;
      return null;
    });
    const SessionProbe = memo(function SessionProbe() {
      useSession();
      renders.session += 1;
      return null;
    });
    const UnreadProbe = memo(function UnreadProbe() {
      useUnreadCount();
      renders.unread += 1;
      return null;
    });
    const ActionsProbe = memo(function ActionsProbe() {
      useInboxActions();
      renders.actions += 1;
      return null;
    });
    function Host(): ReactElement {
      const [tick, setTick] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setTick(tick + 1)}>
            Rerender {tick}
          </button>
          <AppStateProvider>
            <ThemeProbe />
            <SessionProbe />
            <UnreadProbe />
            <ActionsProbe />
          </AppStateProvider>
        </>
      );
    }

    render(<Host />);
    click('Rerender 0');
    click('Rerender 1');

    expect(renders).toEqual({ theme: 1, session: 1, unread: 1, actions: 1 });
  });

  it('theme value keeps its identity while other data changes', () => {
    const seen: unknown[] = [];
    function Probe(): ReactElement {
      useUnreadCount();
      seen.push(useTheme());
      const { pushMessage } = useInboxActions();
      return (
        <button type="button" onClick={pushMessage}>
          Push
        </button>
      );
    }

    render(
      <AppStateProvider>
        <Probe />
      </AppStateProvider>,
    );
    click('Push');
    click('Push');

    expect(seen.length).toBeGreaterThanOrEqual(3);
    expect(new Set(seen).size).toBe(1);
  });
});
