import { useState, type FormEvent, type ReactElement } from 'react';

import { DRAFT_KEY, PRESENCE_CHANNEL, SAVE_DELAY } from '../config';
import { isEmptyDraft } from '../drafts/draft-schema';
import { useDraft } from '../drafts/use-draft';
import { useTabPresence } from '../sync/use-tab-presence';

const STATUS_TEXT = {
  saved: 'Saved',
  unsaved: 'Unsaved changes',
  conflict: 'Not saved: conflict',
} as const;

function createTabId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function DraftForm({ tabId: givenTabId }: { tabId?: string }): ReactElement {
  const [tabId] = useState(() => givenTabId ?? createTabId());
  const draft = useDraft(DRAFT_KEY, SAVE_DELAY);
  const otherTabs = useTabPresence(PRESENCE_CHANNEL, tabId);
  const [published, setPublished] = useState<string | null>(null);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const sent = draft.submit();
    setPublished(sent.title.trim() || '(untitled)');
  };

  return (
    <form onSubmit={onSubmit}>
      {otherTabs > 0 && (
        <p className="muted" data-testid="presence">
          Also open in {otherTabs} other {otherTabs === 1 ? 'tab' : 'tabs'}
        </p>
      )}

      {draft.restored && (
        <p className="muted">
          Draft restored{' '}
          <button type="button" onClick={draft.discard}>
            Discard draft
          </button>
        </p>
      )}

      {draft.conflict && (
        <div role="alert">
          <p>This draft was changed in another tab</p>
          <button type="button" onClick={draft.takeTheirs}>
            Load their version
          </button>{' '}
          <button type="button" onClick={draft.keepMine}>
            Keep mine
          </button>
        </div>
      )}

      <p>
        <label>
          Title{' '}
          <input value={draft.values.title} onChange={(event) => draft.setField('title', event.target.value)} />
        </label>
      </p>
      <p>
        <label>
          Body <textarea value={draft.values.body} onChange={(event) => draft.setField('body', event.target.value)} />
        </label>
      </p>

      <div className="row">
        <button type="submit" disabled={isEmptyDraft(draft.values) || draft.conflict !== null}>
          Publish
        </button>
        <span className="muted" data-testid="save-status">
          {STATUS_TEXT[draft.status]}
        </span>
      </div>

      {published !== null && <p data-testid="published">Published: {published}</p>}
    </form>
  );
}
