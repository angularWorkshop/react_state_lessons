import { createStore } from './lib/create-store';

export interface CounterState {
  count: number;
  step: number;
  history: number[];
}

export const INITIAL_COUNTER: CounterState = { count: 0, step: 1, history: [] };

export const counterStore = createStore<CounterState>(INITIAL_COUNTER);

// Actions live next to the store, not inside components.
export function increment(): void {
  counterStore.setState((state) => ({
    count: state.count + state.step,
    history: [...state.history, state.count + state.step],
  }));
}

export function setStep(step: number): void {
  counterStore.setState({ step });
}

export function resetCounter(): void {
  counterStore.setState(INITIAL_COUNTER);
}
