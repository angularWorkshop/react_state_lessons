export interface DocumentDraft {
  title: string;
  body: string;
}

export interface SaveResult {
  savedAt: string;
}

export interface DocumentsApi {
  saveDocument(draft: DocumentDraft, signal: AbortSignal): Promise<SaveResult>;
}

// A fake backend for the browser preview: answers after 400 ms, fails when the title contains "fail",
// and rejects with AbortError when the request is aborted.
export function createFakeDocumentsApi(latencyMs = 400): DocumentsApi {
  return {
    saveDocument(draft, signal) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          if (draft.title.toLowerCase().includes('fail')) {
            reject(new Error('Server rejected the document'));
            return;
          }
          resolve({ savedAt: new Date().toISOString() });
        }, latencyMs);
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        });
      });
    },
  };
}
