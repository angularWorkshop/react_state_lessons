import { useState, type ReactElement } from 'react';

export const DELAY_MS = 1000;

// TODO: "+3" adds only one, and three quick "+1 in 1s" clicks end up as 1.
// Every update below uses `count` and `pending` from the render where the handler was created.
// Also make sure no timeout fires after the component is gone.
export function CounterButtons(): ReactElement {
  const [count, setCount] = useState(0);
  const [pending, setPending] = useState(0);

  function increment(): void {
    setCount(count + 1);
  }

  function addThree(): void {
    increment();
    increment();
    increment();
  }

  function addLater(): void {
    setPending(pending + 1);
    setTimeout(() => {
      increment();
      setPending(pending - 1);
    }, DELAY_MS);
  }

  return (
    <section aria-label="Counter">
      <h2>Counter</h2>
      <p>Count: {count}</p>
      <p>Pending: {pending}</p>
      <div className="row">
        <button type="button" onClick={increment}>
          +1
        </button>
        <button type="button" onClick={addThree}>
          +3
        </button>
        <button type="button" onClick={addLater}>
          +1 in 1s
        </button>
      </div>
    </section>
  );
}
