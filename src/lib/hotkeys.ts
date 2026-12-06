// TODO: keyboard shortcuts for the editor, wired straight to the actions in ../store/editor-actions.
// '+' and '=' zoom in, '-' zooms out, '0' resets the zoom, 'v' / 'b' / 'e' pick select / brush / eraser.
// - handled keys call event.preventDefault()
// - keys typed into input, textarea, select or a contenteditable element are not shortcuts
// - combinations with Ctrl, Meta or Alt are not ours
// - the returned function removes the listener

export function installHotkeys(_target: Window = window): () => void {
  return () => {};
}
