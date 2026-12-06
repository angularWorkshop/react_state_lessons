import { useEffect, useState, type MouseEvent, type ReactElement } from 'react';

import { CursorBadge } from './components/cursor-badge';
import { startAnalytics } from './lib/analytics';
import { installHotkeys } from './lib/hotkeys';
import { moveCursor, setTool } from './store/editor-actions';
import { useEditorStore, type Tool } from './store/editor-store';

const TOOLS: Tool[] = ['select', 'brush', 'eraser'];

function Toolbar(): ReactElement {
  const tool = useEditorStore((state) => state.tool);
  const zoom = useEditorStore((state) => state.zoom);

  return (
    <div className="row">
      <div className="row" role="group" aria-label="Tools">
        {TOOLS.map((value) => (
          <button key={value} type="button" aria-pressed={tool === value} onClick={() => setTool(value)}>
            {value}
          </button>
        ))}
      </div>
      <span>Tool: {tool}</span>
      <span>Zoom: {Math.round(zoom * 100)}%</span>
    </div>
  );
}

function Canvas(): ReactElement {
  function handleMouseMove(event: MouseEvent<HTMLDivElement>): void {
    const rect = event.currentTarget.getBoundingClientRect();
    moveCursor(event.clientX - rect.left, event.clientY - rect.top);
  }

  return (
    <div
      data-testid="canvas"
      onMouseMove={handleMouseMove}
      style={{ height: 240, border: '1px dashed #cbd5e1', borderRadius: 6 }}
    />
  );
}

export function App(): ReactElement {
  const [events, setEvents] = useState<string[]>([]);

  useEffect(() => {
    const removeHotkeys = installHotkeys();
    const stopAnalytics = startAnalytics((event, payload) => {
      setEvents((list) => [...list, `${event}: ${String(payload.from)} → ${String(payload.to)}`]);
    });
    return () => {
      removeHotkeys();
      stopAnalytics();
    };
  }, []);

  return (
    <main className="page">
      <h1>Zustand outside React</h1>
      <Toolbar />
      <Canvas />
      <CursorBadge />
      <input aria-label="Layer name" placeholder="Typing here does not trigger hotkeys" />
      <ul aria-label="Analytics">
        {events.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
    </main>
  );
}
