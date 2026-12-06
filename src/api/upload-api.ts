export type UploadFile = {
  id: string;
  name: string;
  size: number;
};

export type UploadResult = {
  url: string;
};

export function toUploadFile(file: File): UploadFile {
  return { id: `${file.name}:${file.size}`, name: file.name, size: file.size };
}

// Fake server: about 1.5 s per file, a file with "broken" in its name always fails.
export function uploadToServer(file: UploadFile, signal: AbortSignal): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => {
        if (file.name.includes('broken')) reject(new Error('Server error 500'));
        else resolve({ url: `https://files.example.com/${encodeURIComponent(file.name)}` });
      },
      1000 + Math.min(file.size, 1000),
    );

    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Upload aborted', 'AbortError'));
    });
  });
}
