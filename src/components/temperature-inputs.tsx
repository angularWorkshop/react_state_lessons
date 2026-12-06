import { useAtom } from 'jotai';
import type { ChangeEvent, ReactElement } from 'react';

import { celsiusAtom, fahrenheitAtom } from '../atoms';

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

// An empty or half-typed field ("-") is not a temperature: keep the previous value.
function numberFrom(event: ChangeEvent<HTMLInputElement>): number | null {
  const value = Number(event.target.value);
  return event.target.value.trim() === '' || !Number.isFinite(value) ? null : value;
}

export function TemperatureInputs(): ReactElement {
  const [celsius, setCelsius] = useAtom(celsiusAtom);
  const [fahrenheit, setFahrenheit] = useAtom(fahrenheitAtom);

  return (
    <div className="row">
      <label>
        Celsius{' '}
        <input
          type="number"
          value={round(celsius)}
          onChange={(event) => {
            const value = numberFrom(event);
            if (value !== null) setCelsius(value);
          }}
        />
      </label>
      <label>
        Fahrenheit{' '}
        <input
          type="number"
          value={round(fahrenheit)}
          onChange={(event) => {
            const value = numberFrom(event);
            if (value !== null) setFahrenheit(value);
          }}
        />
      </label>
    </div>
  );
}
