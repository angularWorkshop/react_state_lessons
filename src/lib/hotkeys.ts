import { resetZoom, setTool, zoomIn, zoomOut } from '../store/editor-actions';

const HANDLERS: Record<string, () => void> = {
  '+': zoomIn,
  '=': zoomIn,
  '-': zoomOut,
  '0': resetZoom,
  v: () => setTool('select'),
  b: () => setTool('brush'),
  e: () => setTool('eraser'),
};

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.closest('[contenteditable="true"]')) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function installHotkeys(target: Window = window): () => void {
  function onKeyDown(event: KeyboardEvent): void {
    // Ctrl/Cmd + "-" is the browser zoom, Ctrl + "b" is bold in an editor: not ours.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTyping(event.target)) return;
    const handler = HANDLERS[event.key];
    if (!handler) return;
    event.preventDefault();
    handler();
  }

  target.addEventListener('keydown', onKeyDown);
  return () => target.removeEventListener('keydown', onKeyDown);
}
