import { useState, type ReactElement } from 'react';

import { NotesField } from './notes-field';

export function SettingsPanel(): ReactElement {
  const [compact, setCompact] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [notesKey, setNotesKey] = useState(0);

  return (
    <section aria-label="Settings" className="card">
      <h2>Settings</h2>
      <label>
        <input type="checkbox" checked={compact} onChange={(event) => setCompact(event.target.checked)} />
        Compact layout
      </label>
      <label>
        <input type="checkbox" checked={showTips} onChange={(event) => setShowTips(event.target.checked)} />
        Show tips
      </label>

      {/* A plain element, not a component declared inside SettingsPanel. */}
      <input aria-label="Display name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
      <p>Hello, {displayName || 'stranger'}</p>

      {/* `false` keeps its slot, so NotesField stays at the same position. */}
      {showTips && <p className="muted">Tip: notes are kept while you change the layout.</p>}
      <div className={compact ? 'notes compact' : 'notes'}>
        <NotesField key={notesKey} />
      </div>
      <button type="button" onClick={() => setNotesKey((key) => key + 1)}>
        Reset notes
      </button>
    </section>
  );
}
