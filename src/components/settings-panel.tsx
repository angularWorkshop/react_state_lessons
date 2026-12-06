import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import type { ReactElement } from 'react';

import { changeFontSizeAtom, fontSizeAtom, resetSettingsAtom, themeAtom } from '../settings-atoms';

export function SettingsPanel(): ReactElement {
  const [theme, setTheme] = useAtom(themeAtom);
  const fontSize = useAtomValue(fontSizeAtom);
  const changeFontSize = useSetAtom(changeFontSizeAtom);
  const resetSettings = useSetAtom(resetSettingsAtom);

  return (
    <section data-testid="preview" data-theme={theme} style={{ fontSize, padding: 16 }}>
      <p>Theme: {theme}</p>
      <p>Font size: {fontSize}px</p>
      <div className="row">
        <button type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          Toggle theme
        </button>
        <button type="button" onClick={() => changeFontSize(-2)}>
          A-
        </button>
        <button type="button" onClick={() => changeFontSize(2)}>
          A+
        </button>
        <button type="button" onClick={() => resetSettings()}>
          Reset settings
        </button>
      </div>
    </section>
  );
}
