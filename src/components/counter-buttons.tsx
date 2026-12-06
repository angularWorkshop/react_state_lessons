import { useEffect, useRef, useState, type ReactElement } from 'react';

export const DELAY_MS = 1000;

export function CounterButtons(): ReactElement {
  const [count, setCount] = useState(0);
  const [pending, setPending] = useState(0);
  const timeouts = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const active = timeouts.current;
    return () => {
      active.forEach((id) => clearTimeout(id));
      active.clear();
    };
  }, []);

  function increment(): void {
    setCount((current) => current + 1);
  }

  function addThree(): void {
    increment();
    increment();
    increment();
  }

  function addLater(): void {
    setPending((current) => current + 1);
    const id = setTimeout(() => {
      timeouts.current.delete(id);
      increment();
      setPending((current) => current - 1);
    }, DELAY_MS);
    timeouts.current.add(id);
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
