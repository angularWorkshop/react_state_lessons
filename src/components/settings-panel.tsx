import { useState, type ReactElement } from 'react';

import { NotesField } from './notes-field';

// TODO: the note disappears when you toggle "Compact layout" or "Show tips",
// and the "Display name" input loses focus after every keystroke.
// "Reset notes" does nothing yet.
export function SettingsPanel(): ReactElement {
  const [compact, setCompact] = useState(false);
  const [showTips, setShowTips] = useState(false);
  const [displayName, setDisplayName] = useState('');

  function DisplayNameField(): ReactElement {
    return (
      <input aria-label="Display name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
    );
  }

  function resetNotes(): void {
    // TODO
  }

  const notes = compact ? (
    <section className="notes compact">
      <NotesField />
    </section>
  ) : (
    <div className="notes">
      <NotesField />
    </div>
  );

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

      <DisplayNameField />
      <p>Hello, {displayName || 'stranger'}</p>

      {showTips ? (
        <>
          <p className="muted">Tip: notes are kept while you change the layout.</p>
          {notes}
        </>
      ) : (
        notes
      )}
      <button type="button" onClick={resetNotes}>
        Reset notes
      </button>
    </section>
  );
}
