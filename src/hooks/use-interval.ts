import { useEffect } from 'react';

// TODO: the interval is created once per `delay`, so it keeps calling the callback
// from the render where it was created. AutosaveNote passes a new callback on every
// render and expects the newest one to run.
// Requirements:
// - always call the callback from the latest render;
// - do not restart the timer when only the callback changes;
// - `delay === null` means "paused", a new delay restarts the timer;
// - clear the interval on unmount.
export function useInterval(callback: () => void, delay: number | null): void {
  useEffect(() => {
    if (delay === null) {
      return;
    }
    const id = setInterval(callback, delay);
    return () => clearInterval(id);
  }, [delay]);
}
