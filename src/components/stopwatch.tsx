import { useState, type ReactElement } from 'react';

export const TICK_MS = 100;

export function formatTime(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

// TODO: the stopwatch freezes at 0.1 s, Stop does not stop it, and the timer survives unmount.
// Rework how the interval is created and cleaned up, and how the next value is computed.
export function Stopwatch(): ReactElement {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  let intervalId: ReturnType<typeof setInterval> | undefined;

  function start(): void {
    setRunning(true);
    intervalId = setInterval(() => {
      setElapsed(elapsed + TICK_MS);
    }, TICK_MS);
  }

  function stop(): void {
    setRunning(false);
    clearInterval(intervalId);
  }

  function reset(): void {
    stop();
    setElapsed(0);
  }

  function lap(): void {
    setLaps([...laps, elapsed]);
  }

  return (
    <section aria-label="Stopwatch">
      <h2>Stopwatch</h2>
      <p>Elapsed: {formatTime(elapsed)}</p>
      <div className="row">
        <button type="button" onClick={start}>
          Start
        </button>
        <button type="button" onClick={stop} disabled={!running}>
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
