// TODO: the stored draft has a schema version. Read the current version, migrate version 1
// ({ version: 1, text }) and turn anything you cannot trust into null instead of an exception.
export const DRAFT_VERSION = 2;

export interface DraftValues {
  title: string;
  body: string;
}

/** What lies in localStorage. Version 1 stored a single `text` field. */
export interface StoredDraft extends DraftValues {
  version: typeof DRAFT_VERSION;
  savedAt: number;
}

export const EMPTY_DRAFT: DraftValues = { title: '', body: '' };

export function parseDraft(raw: string | null): StoredDraft | null {
  // TODO
  return raw === null ? null : (JSON.parse(raw) as StoredDraft);
}

export function serializeDraft(values: DraftValues, savedAt: number): string {
  // TODO
  void savedAt;
  return JSON.stringify(values);
}

export function isEmptyDraft(values: DraftValues): boolean {
  // TODO: whitespace does not count as content
  return values.title === '' && values.body === '';
}

export function sameDraft(a: DraftValues, b: DraftValues): boolean {
  return a.title === b.title && a.body === b.body;
}

export function toValues(draft: StoredDraft | null): DraftValues {
  return draft ? { title: draft.title, body: draft.body } : EMPTY_DRAFT;
}
