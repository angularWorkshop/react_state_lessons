import { act, fireEvent, render, screen } from '@testing-library/react';

import { AutosaveNote } from '../../src/components/autosave-note';
import { CounterButtons } from '../../src/components/counter-buttons';
import { Stopwatch } from '../../src/components/stopwatch';
import { useInterval } from '../../src/hooks/use-interval';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

function Probe({ onTick, delay }: { onTick: () => void; delay: number | null }): null {
  // A new arrow function on every render, like a real component would pass.
  useInterval(() => onTick(), delay);
  return null;
}

describe('Stale closures — CounterButtons', () => {
  it('+3 adds three in one click', () => {
    render(<CounterButtons />);

    click('+3');
    click('+1');

    expect(screen.getByText('Count: 4')).toBeInTheDocument();
  });

  it('counts every delayed click, even when they overlap', () => {
    render(<CounterButtons />);

    click('+1 in 1s');
    click('+1 in 1s');
    click('+1 in 1s');
    expect(screen.getByText('Count: 0')).toBeInTheDocument();
    expect(screen.getByText('Pending: 3')).toBeInTheDocument();

    advance(1000);

    expect(screen.getByText('Count: 3')).toBeInTheDocument();
    expect(screen.getByText('Pending: 0')).toBeInTheDocument();
  });

  it('a delayed +1 does not overwrite clicks made while it was waiting', () => {
    render(<CounterButtons />);

    click('+1 in 1s');
    click('+3');
    expect(screen.getByText('Count: 3')).toBeInTheDocument();

    advance(1000);

    expect(screen.getByText('Count: 4')).toBeInTheDocument();
  });

  it('clears pending timeouts on unmount', () => {
    const { unmount } = render(<CounterButtons />);

    click('+1 in 1s');
    click('+1 in 1s');
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Stale closures — Stopwatch', () => {
  it('ticks every 100 ms while running', () => {
    render(<Stopwatch />);

    click('Start');
    advance(1500);

    expect(screen.getByText('Elapsed: 1.5 s')).toBeInTheDocument();
  });

  it('Stop really stops, Start resumes from the same time', () => {
    render(<Stopwatch />);

    click('Start');
    advance(700);
    click('Stop');
    advance(2000);
    expect(screen.getByText('Elapsed: 0.7 s')).toBeInTheDocument();

    click('Start');
    advance(300);
    expect(screen.getByText('Elapsed: 1.0 s')).toBeInTheDocument();
  });

  it('a second Start does not create a second interval', () => {
    render(<Stopwatch />);

    click('Start');
    click('Start');
    advance(1000);

    expect(screen.getByText('Elapsed: 1.0 s')).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(1);
  });

  it('records laps and Reset clears time, laps and the interval', () => {
    render(<Stopwatch />);

    click('Start');
    advance(1200);
    click('Lap');
    advance(800);
    click('Lap');

    expect(screen.getByText('Lap 1: 1.2 s')).toBeInTheDocument();
    expect(screen.getByText('Lap 2: 2.0 s')).toBeInTheDocument();

    click('Reset');
    advance(1000);

    expect(screen.getByText('Elapsed: 0.0 s')).toBeInTheDocument();
    expect(screen.queryByText(/^Lap \d/)).not.toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('clears the interval on unmount', () => {
    const { unmount } = render(<Stopwatch />);

    click('Start');
    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Stale closures — useInterval', () => {
  it('calls the callback from the latest render', () => {
    const calls: string[] = [];
    const { rerender } = render(<Probe delay={100} onTick={() => calls.push('first')} />);

    rerender(<Probe delay={100} onTick={() => calls.push('second')} />);
    advance(100);

    expect(calls).toEqual(['second']);
  });

  it('does not restart the timer when only the callback changes', () => {
    const onTick = vi.fn();
    const { rerender } = render(<Probe delay={100} onTick={onTick} />);

    for (let step = 0; step < 5; step += 1) {
      advance(40);
      rerender(<Probe delay={100} onTick={onTick} />);
    }

    expect(onTick).toHaveBeenCalledTimes(2);
  });

  it('pauses on null, restarts on a new delay and cleans up on unmount', () => {
    const onTick = vi.fn();
    const { rerender, unmount } = render(<Probe delay={null} onTick={onTick} />);

    advance(1000);
    expect(onTick).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);

    rerender(<Probe delay={200} onTick={onTick} />);
    advance(400);
    expect(onTick).toHaveBeenCalledTimes(2);

    rerender(<Probe delay={50} onTick={onTick} />);
    advance(100);
    expect(onTick).toHaveBeenCalledTimes(4);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('Stale closures — AutosaveNote', () => {
  it('saves the latest text, not the text from the first render', () => {
    render(<AutosaveNote />);

    advance(2000);
    expect(screen.getByText('Saves: 0')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'Buy milk' } });
    advance(2000);

    expect(screen.getByText('Last saved: Buy milk')).toBeInTheDocument();
    expect(screen.getByText('Saves: 1')).toBeInTheDocument();

    advance(6000);
    expect(screen.getByText('Saves: 1')).toBeInTheDocument();
  });

  it('typing does not push the next save further away', () => {
    render(<AutosaveNote />);
    const note = screen.getByRole('textbox', { name: 'Note' });

    fireEvent.change(note, { target: { value: 'B' } });
    advance(1500);
    fireEvent.change(note, { target: { value: 'Bread' } });
    advance(500);

    expect(screen.getByText('Last saved: Bread')).toBeInTheDocument();
  });
});
