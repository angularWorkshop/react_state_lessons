import { create } from 'zustand';

interface UiState {
  compact: boolean;
  toggleCompact: () => void;
}

// A global store: one per application, lives as long as the module does (in tests too).
export const useUiStore = create<UiState>()((set) => ({
  compact: false,
  toggleCompact: () => set((state) => ({ compact: !state.compact })),
}));
