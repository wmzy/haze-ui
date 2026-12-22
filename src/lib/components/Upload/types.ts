import type { ReactNode } from 'react';

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

type UploadFile = {
  uid?: string;
  name: string;
  url?: string;
  size?: number;
  status?: 'success' | 'error';
  percent?: number;
};

type UploadValueItem = File | UploadFile;

type UploadFileStatus = {
  file: UploadValueItem;
  status: UploadStatus;
  percent: number;
  error?: string;
};

type UploadRequestOptions = {
  onProgress: (percent: number) => void;
  signal: AbortSignal;
};

type UploadRequest = (
  file: File,
  options: UploadRequestOptions
) => Promise<void>;

type UploadListItemActions = {
  remove: () => void;
  retry: () => void;
  cancel: () => void;
};

type UploadListItemRender = (
  file: UploadValueItem,
  status: UploadStatus,
  percent: number,
  actions: UploadListItemActions
) => ReactNode;

type UploadHandle = {
  upload: (file?: File) => void;
  uploadAll: () => void;
  abort: () => void;
  clear: () => void;
};

type UploadClassNames = {
  trigger?: string;
  list?: string;
  item?: string;
  progress?: string;
}

type UploadEntry = UploadFileStatus & { uid: string };

export type {
  UploadClassNames,
  UploadStatus,
  UploadFile,
  UploadValueItem,
  UploadFileStatus,
  UploadRequestOptions,
  UploadRequest,
  UploadListItemActions,
  UploadListItemRender,
  UploadHandle,
  UploadEntry,
};
