import { useEditorStore } from '../store/editor-store';

export type TrackFn = (event: 'tool_changed' | 'zoom_changed', payload: { from: unknown; to: unknown }) => void;

// subscribe() calls the listener after every setState with (state, prevState).
// The listener compares the fields it cares about, so cursor moves cost one comparison and nothing else.
export function startAnalytics(track: TrackFn): () => void {
  return useEditorStore.subscribe((state, prev) => {
    if (state.tool !== prev.tool) track('tool_changed', { from: prev.tool, to: state.tool });
    if (state.zoom !== prev.zoom) track('zoom_changed', { from: prev.zoom, to: state.zoom });
  });
}
