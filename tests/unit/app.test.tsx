import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { Profiler, type ReactElement } from 'react';

import { App } from '../../src/App';
import {
  averageAtom,
  celsiusAtom,
  clearReadingsAtom,
  fahrenheitAtom,
  rangeAtom,
  readingsAtom,
  saveReadingAtom,
} from '../../src/atoms';
import { ReadingsSummary } from '../../src/components/readings-summary';
import { SaveButton } from '../../src/components/save-button';
import { TemperatureInputs } from '../../src/components/temperature-inputs';

const celsiusInput = () => screen.getByRole('spinbutton', { name: 'Celsius' });
const fahrenheitInput = () => screen.getByRole('spinbutton', { name: 'Fahrenheit' });
const typeCelsius = (value: string) => fireEvent.change(celsiusInput(), { target: { value } });

function renderCounted(ui: ReactElement) {
  const onRender = vi.fn();
  render(
    <Provider>
      <TemperatureInputs />
      <Profiler id="counted" onRender={onRender}>
        {ui}
      </Profiler>
      <SaveButton />
    </Provider>,
  );
  return { renders: () => onRender.mock.calls.length };
}

describe('Atoms without React', () => {
  it('derives Fahrenheit from Celsius', () => {
    const store = createStore();
    expect(store.get(fahrenheitAtom)).toBe(68);
    store.set(celsiusAtom, 100);
    expect(store.get(fahrenheitAtom)).toBe(212);
    store.set(celsiusAtom, -40);
    expect(store.get(fahrenheitAtom)).toBe(-40);
  });

  it('writing Fahrenheit stores Celsius only', () => {
    const store = createStore();
    store.set(fahrenheitAtom, 32);
    expect(store.get(celsiusAtom)).toBe(0);
    store.set(fahrenheitAtom, 50);
    expect(store.get(celsiusAtom)).toBe(10);
  });

  it('saveReading appends the current Celsius value rounded to one decimal', () => {
    const store = createStore();
    store.set(saveReadingAtom);
    store.set(fahrenheitAtom, 100); // 37.777… °C
    store.set(saveReadingAtom);
    expect(store.get(readingsAtom)).toEqual([20, 37.8]);
  });

  it('average is null for an empty list and the mean otherwise', () => {
    const store = createStore();
    expect(store.get(averageAtom)).toBeNull();
    store.set(readingsAtom, [10, 20, 40]);
    expect(store.get(averageAtom)).toBeCloseTo(23.33, 2);
  });

  it('range is null for an empty list and keeps its reference while readings do not change', () => {
    const store = createStore();
    expect(store.get(rangeAtom)).toBeNull();

    store.set(readingsAtom, [12, -3, 7]);
    const range = store.get(rangeAtom);
    expect(range).toEqual({ min: -3, max: 12 });

    store.set(celsiusAtom, 30);
    expect(store.get(rangeAtom)).toBe(range);
  });

  it('clearReadings empties the list and does not notify when it is already empty', () => {
    const store = createStore();
    store.set(readingsAtom, [1, 2]);
    store.set(clearReadingsAtom);
    expect(store.get(readingsAtom)).toEqual([]);

    const listener = vi.fn();
    const unsubscribe = store.sub(readingsAtom, listener);
    store.set(clearReadingsAtom);
    unsubscribe();
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('UI', () => {
  it('keeps both inputs in sync and ignores an empty field', () => {
    render(<App />);
    typeCelsius('100');
    expect(fahrenheitInput()).toHaveValue(212);

    fireEvent.change(fahrenheitInput(), { target: { value: '50' } });
    expect(celsiusInput()).toHaveValue(10);

    typeCelsius('');
    expect(fahrenheitInput()).toHaveValue(50);
  });

  it('shows the count, the average and the range of saved readings', () => {
    render(<App />);
    expect(screen.getByText('No readings yet')).toBeInTheDocument();
    expect(screen.queryByText(/^Range:/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Save reading' }));
    typeCelsius('30');
    fireEvent.click(screen.getByRole('button', { name: 'Save reading' }));

    expect(screen.getByText('Readings: 2')).toBeInTheDocument();
    expect(screen.getByText('Average: 25.0 °C')).toBeInTheDocument();
    expect(screen.getByText('Range: 20.0 … 30.0 °C')).toBeInTheDocument();
  });

  it('"Clear readings" is disabled for an empty list and clears saved readings', () => {
    render(<App />);
    const clear = screen.getByRole('button', { name: 'Clear readings' });
    expect(clear).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Save reading' }));
    expect(clear).toBeEnabled();
    fireEvent.click(clear);

    expect(screen.getByText('Readings: 0')).toBeInTheDocument();
    expect(screen.getByText('No readings yet')).toBeInTheDocument();
  });
});

describe('Render isolation', () => {
  it('SaveButton does not re-render when the temperature or the readings change', () => {
    const { renders } = renderCounted(<SaveButton />);
    const mounted = renders();

    typeCelsius('25');
    fireEvent.change(fahrenheitInput(), { target: { value: '0' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Save reading' })[0]!);

    expect(renders()).toBe(mounted);
  });

  it('ReadingsSummary does not re-render when only the temperature changes', () => {
    const { renders } = renderCounted(<ReadingsSummary />);
    const mounted = renders();

    typeCelsius('25');
    typeCelsius('26');
    expect(renders()).toBe(mounted);

    fireEvent.click(screen.getAllByRole('button', { name: 'Save reading' })[0]!);
    expect(screen.getByText('Average: 26.0 °C')).toBeInTheDocument();
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('components use the action and derived atoms instead of recomputing state', () => {
    const button = read('src/components/save-button.tsx');
    expect(button).toMatch(/useSetAtom\(\s*saveReadingAtom\s*\)/);
    expect(button).not.toMatch(/celsiusAtom|readingsAtom/);

    const summary = read('src/components/readings-summary.tsx');
    expect(summary).toMatch(/useAtomValue\(\s*averageAtom\s*\)/);
    expect(summary).toMatch(/useAtomValue\(\s*rangeAtom\s*\)/);
    expect(summary).not.toMatch(/reduce\(|Math\.(min|max)/);
  });
});
