export type TrackFn = (event: 'tool_changed' | 'zoom_changed', payload: { from: unknown; to: unknown }) => void;

// TODO: subscribe to useEditorStore and report changes of `tool` and `zoom` as
// track('tool_changed', { from, to }) / track('zoom_changed', { from, to }).
// Nothing at start, nothing for cursor moves. Return the function that stops tracking.
export function startAnalytics(_track: TrackFn): () => void {
  return () => {};
}
