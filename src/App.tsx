import type { FormEvent, ReactElement } from 'react';

import { HydrationGate } from './components/hydration-gate';
import { usePrefsStore } from './store/prefs-store';
import { FONT_SIZE_MAX, FONT_SIZE_MIN, type Theme } from './store/prefs-types';

function Settings(): ReactElement {
  const theme = usePrefsStore((state) => state.theme);
  const fontSize = usePrefsStore((state) => state.fontSize);
  const setTheme = usePrefsStore((state) => state.setTheme);
  const setFontSize = usePrefsStore((state) => state.setFontSize);

  return (
    <section className="row">
      <label>
        Theme{' '}
        <select aria-label="Theme" value={theme} onChange={(event) => setTheme(event.target.value as Theme)}>
          <option value="system">system</option>
          <option value="light">light</option>
          <option value="dark">dark</option>
        </select>
      </label>
      <label>
        Font size{' '}
        <input
          type="number"
          aria-label="Font size"
          min={FONT_SIZE_MIN}
          max={FONT_SIZE_MAX}
          value={fontSize}
          onChange={(event) => setFontSize(Number(event.target.value))}
        />
      </label>
    </section>
  );
}

function Bookmarks(): ReactElement {
  const bookmarks = usePrefsStore((state) => state.bookmarks);
  const draft = usePrefsStore((state) => state.draft);
  const setDraft = usePrefsStore((state) => state.setDraft);
  const addBookmark = usePrefsStore((state) => state.addBookmark);
  const removeBookmark = usePrefsStore((state) => state.removeBookmark);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    addBookmark();
  }

  return (
    <section>
      <form className="row" onSubmit={handleSubmit}>
        <input aria-label="Bookmark" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button type="submit">Add bookmark</button>
      </form>
      <ul aria-label="Bookmarks">
        {bookmarks.map((bookmark) => (
          <li key={bookmark.id} className="row">
            {bookmark.title}
            <button type="button" onClick={() => removeBookmark(bookmark.id)}>
              Remove {bookmark.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function App(): ReactElement {
  return (
    <main className="page">
      <h1>Reader settings</h1>
      <HydrationGate>
        <Settings />
        <Bookmarks />
      </HydrationGate>
    </main>
  );
}
