import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen } from '@testing-library/react';
import type { PersistStorage } from 'zustand/middleware';

import { migratePrefs } from '../../src/store/migrations';
import { PREFS_KEY, type PersistedPrefs } from '../../src/store/prefs-types';

// Every test "reloads the page": localStorage is prepared first, then the store module is imported anew,
// so persist hydrates exactly like it does on a real start.
async function boot(saved?: unknown) {
  localStorage.clear();
  if (saved !== undefined) {
    localStorage.setItem(PREFS_KEY, typeof saved === 'string' ? saved : JSON.stringify(saved));
  }
  return reload();
}

async function reload() {
  vi.resetModules();
  const { usePrefsStore } = await import('../../src/store/prefs-store');
  const { App } = await import('../../src/App');
  return { usePrefsStore, App };
}

const saved = () => JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null') as { state: Record<string, unknown>; version: number } | null;

describe('persist basics', () => {
  it('starts with defaults when nothing is saved and marks itself hydrated', async () => {
    const { usePrefsStore } = await boot();

    expect(usePrefsStore.getState()).toMatchObject({
      theme: 'system',
      fontSize: 16,
      bookmarks: [],
      draft: '',
      hasHydrated: true,
    });
  });

  it('saves only theme, fontSize and bookmarks, with version 2', async () => {
    const { usePrefsStore } = await boot();

    act(() => {
      usePrefsStore.getState().setTheme('dark');
      usePrefsStore.getState().setDraft('Zustand docs');
      usePrefsStore.getState().addBookmark();
      usePrefsStore.getState().setDraft('typed, not saved');
    });

    expect(saved()).toEqual({
      state: { theme: 'dark', fontSize: 16, bookmarks: [{ id: 1, title: 'Zustand docs' }] },
      version: 2,
    });
  });

  it('restores saved prefs after a reload, but not the draft', async () => {
    const first = await boot();
    act(() => {
      first.usePrefsStore.getState().setFontSize(20);
      first.usePrefsStore.getState().setDraft('unsaved');
    });

    const { usePrefsStore, App } = await reload();
    render(<App />);

    expect(usePrefsStore.getState()).toMatchObject({ fontSize: 20, draft: '' });
    expect(screen.getByRole('spinbutton', { name: 'Font size' })).toHaveValue(20);
  });
});

describe('versions and migrations', () => {
  it('migrates version 0 data on load', async () => {
    const { usePrefsStore } = await boot({
      state: { darkMode: true, fontSize: 'large', favorites: ['React docs', 'Zustand docs'] },
      version: 0,
    });

    expect(usePrefsStore.getState()).toMatchObject({
      theme: 'dark',
      fontSize: 18,
      bookmarks: [
        { id: 1, title: 'React docs' },
        { id: 2, title: 'Zustand docs' },
      ],
    });
  });

  it('migrates version 1 data and writes the result back as version 2', async () => {
    const { usePrefsStore } = await boot({
      state: { theme: 'system', fontSize: 'small', bookmarks: [{ id: 7, title: 'Kept' }] },
      version: 1,
    });

    expect(usePrefsStore.getState()).toMatchObject({ theme: 'system', fontSize: 14, bookmarks: [{ id: 7, title: 'Kept' }] });
    expect(saved()).toEqual({
      state: { theme: 'system', fontSize: 14, bookmarks: [{ id: 7, title: 'Kept' }] },
      version: 2,
    });
  });

  it('migratePrefs survives incomplete and odd old data', () => {
    expect(migratePrefs({ darkMode: false, fontSize: 'huge' }, 0)).toEqual({ theme: 'light', fontSize: 16, bookmarks: [] });
    expect(migratePrefs({ favorites: ['A', 42, null, 'B'] }, 0).bookmarks).toEqual([
      { id: 1, title: 'A' },
      { id: 2, title: 'B' },
    ]);
    expect(migratePrefs(null, 0)).toEqual({ theme: 'light', fontSize: 16, bookmarks: [] });
    expect(migratePrefs({ theme: 'dark', fontSize: 'medium', bookmarks: [] }, 1)).toEqual({
      theme: 'dark',
      fontSize: 16,
      bookmarks: [],
    });
  });

  it('ignores data written by a newer version of the app', async () => {
    const { usePrefsStore } = await boot({ state: { theme: 'dark', fontSize: { px: 30 }, panels: [] }, version: 3 });

    expect(usePrefsStore.getState()).toMatchObject({ theme: 'system', fontSize: 16, bookmarks: [] });
  });

  it('treats broken JSON as "nothing saved": defaults, hydrated, the broken value is replaced', async () => {
    const { usePrefsStore } = await boot('{"state": {"theme": "dark"');

    expect(usePrefsStore.getState()).toMatchObject({ theme: 'system', fontSize: 16, hasHydrated: true });
    expect(saved()).toEqual({ state: { theme: 'system', fontSize: 16, bookmarks: [] }, version: 2 });
  });
});

describe('actions', () => {
  it('setFontSize clamps to 12..24 and rounds', async () => {
    const { usePrefsStore } = await boot();
    const { setFontSize } = usePrefsStore.getState();

    act(() => setFontSize(40));
    expect(usePrefsStore.getState().fontSize).toBe(24);
    act(() => setFontSize(3));
    expect(usePrefsStore.getState().fontSize).toBe(12);
    act(() => setFontSize(17.6));
    expect(usePrefsStore.getState().fontSize).toBe(18);
  });

  it('bookmarks: trimmed, no empty titles or duplicates, ids continue after the largest one', async () => {
    const { usePrefsStore, App } = await boot({
      state: { theme: 'light', fontSize: 16, bookmarks: [{ id: 5, title: 'Old' }] },
      version: 2,
    });
    render(<App />);
    const field = screen.getByRole('textbox', { name: 'Bookmark' });
    const add = screen.getByRole('button', { name: 'Add bookmark' });

    for (const value of ['  New one ', '   ', 'old', 'NEW ONE']) {
      fireEvent.change(field, { target: { value } });
      fireEvent.click(add);
    }

    expect(usePrefsStore.getState().bookmarks).toEqual([
      { id: 5, title: 'Old' },
      { id: 6, title: 'New one' },
    ]);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Old' }));
    expect(saved()?.state.bookmarks).toEqual([{ id: 6, title: 'New one' }]);
  });
});

describe('hydration', () => {
  it('HydrationGate waits for slow (async) storage before showing the settings', async () => {
    const { usePrefsStore, App } = await boot();
    let release!: () => void;
    const slow: PersistStorage<PersistedPrefs> = {
      getItem: () =>
        new Promise((resolveItem) => {
          release = () => resolveItem({ state: { theme: 'dark', fontSize: 22, bookmarks: [] }, version: 2 });
        }),
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    usePrefsStore.persist.setOptions({ storage: slow as never });
    act(() => usePrefsStore.setState({ hasHydrated: false }));

    render(<App />);
    let hydration!: Promise<void>;
    act(() => {
      hydration = usePrefsStore.persist.rehydrate();
    });
    expect(screen.getByRole('status')).toHaveTextContent('Loading settings…');
    expect(screen.queryByRole('combobox', { name: 'Theme' })).not.toBeInTheDocument();

    await act(async () => {
      release();
      await hydration;
    });

    expect(screen.getByRole('combobox', { name: 'Theme' })).toHaveValue('dark');
    expect(screen.getByRole('spinbutton', { name: 'Font size' })).toHaveValue(22);
  });

  it('the store sets the flag from onRehydrateStorage', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/store/prefs-store.ts'), 'utf8');

    expect(source).toMatch(/onRehydrateStorage\s*:/);
    expect(source).toMatch(/partialize\s*:/);
    expect(source).toMatch(/migrate\s*:/);
  });
});
