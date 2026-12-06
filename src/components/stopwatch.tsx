import { useEffect, useState, type ReactElement } from 'react';

export const TICK_MS = 100;

export function formatTime(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

export function Stopwatch(): ReactElement {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);

  // One interval per "running" period. The cleanup runs on Stop, on Reset and on unmount.
  useEffect(() => {
    if (!running) {
      return;
    }
    const id = setInterval(() => {
      setElapsed((current) => current + TICK_MS);
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  function reset(): void {
    setRunning(false);
    setElapsed(0);
    setLaps([]);
  }

  function lap(): void {
    // Reading `elapsed` here is fine: a click handler belongs to the latest render.
    setLaps((current) => [...current, elapsed]);
  }

  return (
    <section aria-label="Stopwatch">
      <h2>Stopwatch</h2>
      <p>Elapsed: {formatTime(elapsed)}</p>
      <div className="row">
        <button type="button" onClick={() => setRunning(true)} disabled={running}>
          Start
        </button>
        <button type="button" onClick={() => setRunning(false)} disabled={!running}>
          Stop
        </button>
        <button type="button" onClick={lap} disabled={!running}>
          Lap
        </button>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </div>
      <ol aria-label="Laps">
        {laps.map((time, index) => (
          <li key={index}>
            Lap {index + 1}: {formatTime(time)}
          </li>
        ))}
      </ol>
    </section>
  );
}
