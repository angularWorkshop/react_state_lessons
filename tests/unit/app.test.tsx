import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createStore } from 'jotai';

import { App } from '../../src/App';
import { NoteEditor } from '../../src/components/note-editor';
import { noteTextAtom } from '../../src/note-atoms';
import { changeFontSizeAtom, fontSizeAtom, resetSettingsAtom, themeAtom } from '../../src/settings-atoms';

beforeEach(() => {
  localStorage.clear();
});

// Mount the atoms the way a component would: onMount reads localStorage and subscribes to `storage`.
function mounted() {
  const store = createStore();
  store.sub(themeAtom, () => {});
  store.sub(fontSizeAtom, () => {});
  return store;
}

function fromAnotherTab(key: string, newValue: string | null) {
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', { key, newValue, storageArea: localStorage }));
  });
}

const preview = () => screen.getByTestId('preview');
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('Storage atoms', () => {
  it('start with defaults and save changes as JSON', () => {
    const store = mounted();
    expect(store.get(themeAtom)).toBe('light');
    expect(store.get(fontSizeAtom)).toBe(16);

    store.set(themeAtom, 'dark');
    store.set(changeFontSizeAtom, 2);
    expect(localStorage.getItem('settings:theme')).toBe('"dark"');
    expect(localStorage.getItem('settings:font-size')).toBe('18');
  });

  it('pick up saved values', () => {
    localStorage.setItem('settings:theme', '"dark"');
    localStorage.setItem('settings:font-size', '20');
    const store = mounted();
    expect(store.get(themeAtom)).toBe('dark');
    expect(store.get(fontSizeAtom)).toBe(20);
  });

  it.each([
    ['"purple"', '"huge"'],
    ['{oops', '99'],
    ['42', '13.5'],
  ])('fall back to defaults for invalid saved values (%s, %s)', (theme, fontSize) => {
    localStorage.setItem('settings:theme', theme);
    localStorage.setItem('settings:font-size', fontSize);
    const store = mounted();
    expect(store.get(themeAtom)).toBe('light');
    expect(store.get(fontSizeAtom)).toBe(16);
  });

  it('keep the font size within 12–24', () => {
    const store = mounted();
    store.set(changeFontSizeAtom, 100);
    expect(store.get(fontSizeAtom)).toBe(24);
    store.set(changeFontSizeAtom, -100);
    expect(store.get(fontSizeAtom)).toBe(12);
  });

  it('reset restores defaults and removes the keys', () => {
    const store = mounted();
    store.set(themeAtom, 'dark');
    store.set(changeFontSizeAtom, 4);
    store.set(resetSettingsAtom);
    expect(store.get(themeAtom)).toBe('light');
    expect(store.get(fontSizeAtom)).toBe(16);
    expect(localStorage.getItem('settings:theme')).toBeNull();
    expect(localStorage.getItem('settings:font-size')).toBeNull();
  });
});

describe('Settings UI', () => {
  it('settings survive a "page reload" (remount)', () => {
    const first = render(<App />);
    click('Toggle theme');
    click('A+');
    first.unmount();

    render(<App />);
    expect(preview()).toHaveAttribute('data-theme', 'dark');
    expect(screen.getByText('Font size: 18px')).toBeInTheDocument();
  });

  it('follows changes from another tab and validates them too', () => {
    render(<App />);
    fromAnotherTab('settings:theme', '"dark"');
    expect(preview()).toHaveAttribute('data-theme', 'dark');

    fromAnotherTab('settings:font-size', '22');
    expect(screen.getByText('Font size: 22px')).toBeInTheDocument();

    fromAnotherTab('settings:font-size', '1000');
    expect(screen.getByText('Font size: 16px')).toBeInTheDocument();

    fromAnotherTab('settings:theme', null); // the other tab pressed "Reset settings"
    expect(preview()).toHaveAttribute('data-theme', 'light');
  });
});

describe('Provider, createStore, useHydrateAtoms', () => {
  it('App works with the store passed in props', () => {
    const store = createStore();
    render(<App store={store} />);

    click('A+');
    expect(store.get(fontSizeAtom)).toBe(18);

    act(() => store.set(themeAtom, 'dark'));
    expect(preview()).toHaveAttribute('data-theme', 'dark');
  });

  it('each editor starts from its own initialText and keeps its own text', () => {
    render(<App />);
    const today = screen.getByRole('textbox', { name: 'Today' });
    const ideas = screen.getByRole('textbox', { name: 'Ideas' });
    expect(today).toHaveValue('Buy milk');
    expect(ideas).toHaveValue('');

    fireEvent.change(ideas, { target: { value: 'Learn Jotai' } });
    expect(ideas).toHaveValue('Learn Jotai');
    expect(today).toHaveValue('Buy milk');
    expect(within(screen.getByTestId('note-Ideas')).getByText('Characters: 11')).toBeInTheDocument();
  });

  it('hydrates once: a new initialText does not overwrite what the user typed', () => {
    const { rerender } = render(<NoteEditor label="Draft" initialText="one" />);
    const textarea = screen.getByRole('textbox', { name: 'Draft' });
    fireEvent.change(textarea, { target: { value: 'typed' } });

    rerender(<NoteEditor label="Draft" initialText="two" />);
    expect(screen.getByRole('textbox', { name: 'Draft' })).toHaveValue('typed');
  });

  it('note text stays in the editor store and never leaks into the app store', () => {
    const store = createStore();
    render(<App store={store} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Today' }), { target: { value: 'Secret' } });

    expect(store.get(noteTextAtom)).toBe('');
  });

  it('editors use the theme and the font size of the app store', () => {
    render(<App />);
    click('A+');
    click('Toggle theme');

    expect(screen.getByRole('textbox', { name: 'Today' })).toHaveStyle({ fontSize: '18px' });
    expect(screen.getByTestId('note-Ideas')).toHaveAttribute('data-theme', 'dark');
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses atomWithStorage, useHydrateAtoms and createStore', () => {
    const atoms = read('src/settings-atoms.ts');
    expect(atoms).toMatch(/atomWithStorage(<Theme>)?\(\s*['"]settings:theme['"]/);
    expect(atoms).toMatch(/atomWithStorage(<number>)?\(\s*['"]settings:font-size['"]/);
    expect(read('src/components/note-editor.tsx')).toMatch(/useHydrateAtoms\(/);
    expect(read('src/App.tsx')).toMatch(/createStore\(/);
  });
});
