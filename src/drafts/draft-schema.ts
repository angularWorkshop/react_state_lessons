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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Reads a stored draft of any known version. Anything else (no value, broken JSON,
 * wrong field types, a version from the future) gives null, never an exception.
 */
export function parseDraft(raw: string | null): StoredDraft | null {
  if (raw === null) return null;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data)) return null;

  const savedAt = typeof data.savedAt === 'number' ? data.savedAt : 0;

  if (data.version === 1 && typeof data.text === 'string') {
    return { version: DRAFT_VERSION, title: '', body: data.text, savedAt };
  }
  if (data.version === DRAFT_VERSION && typeof data.title === 'string' && typeof data.body === 'string') {
    return { version: DRAFT_VERSION, title: data.title, body: data.body, savedAt };
  }
  return null;
}

export function serializeDraft(values: DraftValues, savedAt: number): string {
  const draft: StoredDraft = { version: DRAFT_VERSION, title: values.title, body: values.body, savedAt };
  return JSON.stringify(draft);
}

export function isEmptyDraft(values: DraftValues): boolean {
  return values.title.trim() === '' && values.body.trim() === '';
}

export function sameDraft(a: DraftValues, b: DraftValues): boolean {
  return a.title === b.title && a.body === b.body;
}

export function toValues(draft: StoredDraft | null): DraftValues {
  return draft ? { title: draft.title, body: draft.body } : EMPTY_DRAFT;
}
