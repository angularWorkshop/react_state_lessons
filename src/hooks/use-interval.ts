import { useEffect, useLayoutEffect, useRef } from 'react';

export function useInterval(callback: () => void, delay: number | null): void {
  const savedCallback = useRef(callback);

  // After every render the ref points at the callback from that render.
  useLayoutEffect(() => {
    savedCallback.current = callback;
  });

  // The timer depends only on the delay. A new callback does not restart it.
  useEffect(() => {
    if (delay === null) {
      return;
    }
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
