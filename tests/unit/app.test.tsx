import '@testing-library/jest-dom/vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Profiler } from 'react';

import { App } from '../../src/App';
import { SEARCH_DELAY } from '../../src/search/use-url-search';

// Captured before the spies below, so test navigation is not counted as an app write.
const rawReplaceState = window.history.replaceState.bind(window.history);
const openAt = (path: string) => rawReplaceState(null, '', path);

/** Back / Forward: the URL is already different, then popstate fires. */
const popTo = (path: string) =>
  act(() => {
    rawReplaceState(null, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });

const field = () => screen.getByRole('textbox', { name: 'Search cities' }) as HTMLInputElement;
const type = (value: string) => fireEvent.change(field(), { target: { value } });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const cities = () =>
  within(screen.getByRole('list', { name: 'Cities' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent);
const query = () => new URLSearchParams(window.location.search).get('q');

let replaceSpy: ReturnType<typeof vi.spyOn>;
let pushSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.useFakeTimers();
  openAt('/');
  replaceSpy = vi.spyOn(window.history, 'replaceState');
  pushSpy = vi.spyOn(window.history, 'pushState');
});

afterEach(() => {
  replaceSpy.mockRestore();
  pushSpy.mockRestore();
  vi.useRealTimers();
});

describe('Initial state', () => {
  it('takes the query from the URL on load', () => {
    openAt('/?q=par&lang=en');
    render(<App />);

    expect(field()).toHaveValue('par');
    expect(cities()).toEqual(['Paris', 'Parma']);
    expect(screen.getByTestId('count')).toHaveTextContent('Showing 2 of 2');
  });

  it('shows the first results for an empty query and a message when nothing matches', () => {
    render(<App />);
    expect(screen.getByTestId('count')).toHaveTextContent('Showing 5 of 37');
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();

    type('  BER ');
    expect(cities()).toEqual(['Bergen', 'Berlin', 'Bern']);
    type('xyz ');
    expect(screen.getByText('No cities match “xyz”')).toBeInTheDocument();
  });
});

describe('Debounced URL writes', () => {
  it('writes the URL once, after the pause, with replaceState and without new history entries', () => {
    openAt('/?lang=en');
    render(<App />);
    const length = window.history.length;

    type('p');
    wait(100);
    type('pa');
    wait(100);
    type('par');
    wait(SEARCH_DELAY - 1);
    expect(query()).toBeNull();
    expect(replaceSpy).not.toHaveBeenCalled();

    wait(1);
    expect(window.location.search).toBe('?lang=en&q=par');
    expect(replaceSpy).toHaveBeenCalledTimes(1);
    expect(pushSpy).not.toHaveBeenCalled();
    expect(window.history.length).toBe(length);
  });

  it('trims the value and removes the param when the field is emptied', () => {
    openAt('/?q=rome&lang=en');
    render(<App />);

    type('  ber  ');
    wait(SEARCH_DELAY);
    expect(query()).toBe('ber');

    type('   ');
    wait(SEARCH_DELAY);
    expect(window.location.search).toBe('?lang=en');
  });

  it('does not put its own write back into the field: spaces and the cursor survive', () => {
    render(<App />);
    type('par ');
    field().setSelectionRange(1, 1);

    wait(SEARCH_DELAY);
    expect(query()).toBe('par');
    expect(field()).toHaveValue('par ');
    expect(field().selectionStart).toBe(1);

    // typing on top of a written value keeps going as usual
    type('paris');
    wait(SEARCH_DELAY);
    expect(query()).toBe('paris');
    expect(field()).toHaveValue('paris');
  });

  it('cancels a pending write on unmount', () => {
    const { unmount } = render(<App />);
    type('oslo');
    unmount();
    wait(SEARCH_DELAY * 3);

    expect(query()).toBeNull();
    expect(replaceSpy).not.toHaveBeenCalled();
  });
});

describe('Back and Forward', () => {
  it('an external URL change overwrites the field and the results', () => {
    render(<App />);
    type('rome');
    wait(SEARCH_DELAY);

    popTo('/?q=ber');
    expect(field()).toHaveValue('ber');
    expect(cities()).toEqual(['Bergen', 'Berlin', 'Bern']);

    popTo('/');
    expect(field()).toHaveValue('');
    expect(screen.getByTestId('count')).toHaveTextContent('Showing 5 of 37');
  });

  it('an external change cancels the pending write of what was typed before it', () => {
    render(<App />);
    type('xyz');
    wait(100);

    popTo('/?q=ber');
    wait(SEARCH_DELAY * 3);

    expect(window.location.search).toBe('?q=ber');
    expect(field()).toHaveValue('ber');
    expect(replaceSpy).not.toHaveBeenCalled();
  });

  it('keeps typing that happens after the URL caught up', () => {
    openAt('/?q=pa');
    render(<App />);

    type('par');
    wait(SEARCH_DELAY);
    type('pari');
    // the URL still says "par", the field must keep "pari"
    expect(field()).toHaveValue('pari');
    wait(SEARCH_DELAY);
    expect(query()).toBe('pari');
  });
});

describe('Keyboard and buttons', () => {
  it('Enter writes immediately, Escape and Clear empty the field and the URL immediately', () => {
    openAt('/?lang=en');
    render(<App />);

    type(' tokyo ');
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(query()).toBe('tokyo');

    fireEvent.keyDown(field(), { key: 'Escape' });
    expect(field()).toHaveValue('');
    expect(window.location.search).toBe('?lang=en');

    type('riga');
    wait(SEARCH_DELAY);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(field()).toHaveValue('');
    expect(window.location.search).toBe('?lang=en');
    wait(SEARCH_DELAY * 3);
    expect(window.location.search).toBe('?lang=en');
    expect(pushSpy).not.toHaveBeenCalled();
  });
});

describe('useDeferredValue', () => {
  it('commits the field first with a stale list marked aria-busy, then the fresh list', () => {
    const busy: Array<string | null> = [];
    const values: string[] = [];
    render(
      <Profiler
        id="app"
        onRender={() => {
          busy.push(screen.getByTestId('results').getAttribute('aria-busy'));
          values.push(field().value);
        }}
      >
        <App />
      </Profiler>,
    );
    busy.length = 0;
    values.length = 0;

    type('mu');

    expect(busy).toEqual(['true', 'false']);
    expect(values).toEqual(['mu', 'mu']);
    expect(cities()).toEqual(['Munich']);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('defers the list, memoizes it and writes the URL with replace', () => {
    expect(read('src/components/search-page.tsx')).toMatch(/useDeferredValue\(/);
    expect(read('src/components/results-list.tsx')).toMatch(/memo\(/);
    const hook = read('src/search/use-url-search.ts');
    expect(hook).toMatch(/replace:\s*true/);
    expect(hook).not.toMatch(/pushState/);
  });
});
