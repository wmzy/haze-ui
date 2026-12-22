import type { UploadRequest, UploadRequestOptions } from './types';

type XhrUploadConfig = {
  action: string;
  method?: string;
  headers?: Record<string, string>;
  name?: string;
  data?: Record<string, string | Blob>;
};

function createXhrRequest(config: XhrUploadConfig): UploadRequest {
  return (file: File, options: UploadRequestOptions) =>
    new Promise<void>((resolve, reject) => {
      if (options.signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      const xhr = new XMLHttpRequest();
      const form = new FormData();
      form.append(config.name ?? 'file', file);
      if (config.data) {
        for (const [key, value] of Object.entries(config.data)) {
          form.append(key, value);
        }
      }
      xhr.open(config.method ?? 'POST', config.action);
      if (config.headers) {
        for (const [key, value] of Object.entries(config.headers)) {
          xhr.setRequestHeader(key, value);
        }
      }
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          options.onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve();
        else reject(new Error(`Upload failed with status ${xhr.status}`));
      };
      xhr.onerror = () => reject(new TypeError('Network error'));
      xhr.onabort = () => reject(new DOMException('Aborted', 'AbortError'));
      options.signal.addEventListener(
        'abort',
        () => {
          xhr.abort();
        },
        { once: true }
      );
      xhr.send(form);
    });
}

export type { XhrUploadConfig };
export { createXhrRequest };
