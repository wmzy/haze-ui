import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';
import type {
  UploadClassNames,
  UploadEntry,
  UploadFileStatus,
  UploadHandle,
  UploadListItemRender,
  UploadRequest,
  UploadValueItem,
} from './types';

import { css } from '@linaria/core';
import { useRef, useState, useCallback, useEffect, useImperativeHandle } from 'react';

import { useStrings } from '../LocaleProvider';
import { useLatest } from '../../hooks/useLatest';
import { formatFileSize } from '../../utils/file-size';
import { clamp } from '../../utils/math';

import UploadList from './UploadList';
import { createXhrRequest } from './xhr-upload';

type UploadCoreProps = {
  value: UploadValueItem[];
  onChange: (files: UploadValueItem[]) => void;
  accept?: string;
  droppable?: boolean;
  paste?: boolean;
  beforeUpload?: (file: File) => boolean | Promise<boolean>;
  maxSize?: number;
  maxCount?: number;
  multiple?: boolean;
  request?: UploadRequest;
  action?: string;
  method?: string;
  headers?: Record<string, string>;
  name?: string;
  data?: Record<string, string | Blob>;
  manual?: boolean;
  concurrency?: number;
  showUploadList?: boolean | { itemRender?: UploadListItemRender };
  listType?: 'text' | 'picture' | 'picture-card';
  onPreview?: (file: UploadValueItem) => void;
  removeLabel?: string;
  directory?: boolean;
  onStatusChange?: (files: UploadFileStatus[]) => void;
  classNames?: UploadClassNames;
  className?: string;
  children?: ReactNode;
  ref?: Ref<UploadHandle>;
} & Omit<
  ComponentPropsWithoutRef<'div'>,
  | 'value'
  | 'onChange'
  | 'children'
  | 'onClick'
  | 'onDrop'
  | 'onDragOver'
  | 'onDragEnter'
  | 'onDragLeave'
  | 'onKeyDown'
  | 'onPaste'
  | 'role'
  | 'tabIndex'
>;

const zoneBase = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--haze-space-8) var(--haze-space-4);
  border: 2px dashed transparent;
  border-radius: var(--haze-radius-lg);
  color: var(--haze-color-text-muted);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  cursor: pointer;
  transition: border-color var(--haze-duration-fast), background var(--haze-duration-fast);
  text-align: center;
`;

const dropArea = css`
  border-color: var(--haze-color-border);
  background: var(--haze-color-bg-subtle);

  &:hover,
  &[data-dragover='true'] {
    border-color: var(--haze-color-primary);
    background: var(--haze-color-primary-subtle);
  }
`;

const clickArea = css`
  background: var(--haze-color-bg-subtle);

  &:hover {
    background: var(--haze-color-primary-subtle);
  }
`;

const iconStyle = css`
  margin-bottom: var(--haze-space-3);
  color: var(--haze-color-text-muted);
`;

const hiddenInput = css`
  display: none;
`;

function normalizeForAccept(nameOrType: string): string {
  return nameOrType.toLowerCase().replace(/([./])jpg\b/g, '$1jpeg');
}

function matchesAccept(file: File, accept: string): boolean {
  const name = normalizeForAccept(file.name);
  const type = normalizeForAccept(file.type);
  return accept
    .toLowerCase()
    .split(',')
    .map((token) => normalizeForAccept(token.trim()))
    .filter((token) => token.length > 0)
    .some((token) =>
      token.startsWith('.')
        ? name.endsWith(token)
        : token.endsWith('/*')
          ? type.startsWith(token.slice(0, -1))
          : type === token
    );
}

function clampPercent(percent: number): number {
  return clamp(Math.round(percent), 0, 100);
}

function resolveMaxSize(maxSize: number | undefined): number | null {
  return maxSize != null && Number.isFinite(maxSize) && maxSize > 0
    ? maxSize
    : null;
}

function sizeErrorMessage(file: File, maxSize: number): string {
  return `${formatFileSize(file.size)} exceeds the ${formatFileSize(maxSize)} limit`;
}

function resolveConcurrency(concurrency: number): number {
  return Number.isFinite(concurrency) && concurrency >= 1
    ? Math.floor(concurrency)
    : Infinity;
}

const itemUids = new WeakMap<object, string>();
const uidCounter = { n: 0 };
function uidFor(item: UploadValueItem): string {
  if (!(item instanceof File) && item.uid) return item.uid;
  const existing = itemUids.get(item);
  if (existing) return existing;
  uidCounter.n += 1;
  const uid = `haze-upload-file-${uidCounter.n}`;
  itemUids.set(item, uid);
  return uid;
}

export default function UploadCore({
  value,
  onChange,
  accept,
  droppable = true,
  paste = false,
  beforeUpload,
  maxCount,
  maxSize,
  multiple = false,
  request,
  action,
  method,
  headers,
  name,
  data,
  manual = false,
  concurrency = 4,
  showUploadList,
  listType,
  onPreview,
  removeLabel,
  directory,
  onStatusChange,
  classNames,
  className,
  children,
  ref,
  ...rest
}: UploadCoreProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const strings = useStrings('upload');

  const executor: UploadRequest | undefined =
    request ??
    (action != null
      ? createXhrRequest({ action, method, headers, name, data })
      : undefined);
  const armed = executor != null;
  const listEnabled = showUploadList != null && showUploadList !== false;
  const tracking = armed || listEnabled;

  const latestValue = useLatest(value);

  const entriesRef = useLatest(entries);
  const latestExecutor = useLatest(executor);
  const latestOnChange = useLatest(onChange);
  const latestOnStatusChange = useLatest(onStatusChange);
  const latestConcurrency = useLatest(resolveConcurrency(concurrency));

  const sizeRejected = useRef(new Map<File, string>());

  const controllers = useRef(new Map<string, AbortController>());
  const pendingFiles = useRef<File[]>([]);
  const pendingUids = useRef(new Set<string>());
  const attemptedUids = useRef(new Set<string>());
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    const inFlight = controllers.current;
    return () => {
      mountedRef.current = false;
      inFlight.forEach((controller) => controller.abort());
      inFlight.clear();
    };
  }, []);

  const runUpload = useCallback((file: File) => {
    if (!latestExecutor.current || !mountedRef.current) return;
    if (sizeRejected.current.has(file)) return;
    const entry = entriesRef.current.find((e) => e.file === file);
    if (!entry || controllers.current.has(entry.uid)) return;
    if (pendingUids.current.has(entry.uid)) return;

    function startUpload(queued: File, queuedEntry: UploadEntry) {
      const exec = latestExecutor.current;
      if (!exec || !mountedRef.current) return;
      const { uid } = queuedEntry;
      const controller = new AbortController();
      controllers.current.set(uid, controller);
      setEntries((prev) =>
        prev.map((e) =>
          e.uid === uid ? { ...e, status: 'uploading', percent: 0 } : e
        )
      );
      exec(queued, {
        signal: controller.signal,
        onProgress: (percent) => {
          setEntries((prev) =>
            prev.map((e) =>
              e.uid === uid && e.status === 'uploading'
                ? { ...e, percent: clampPercent(percent) }
                : e
            )
          );
        },
      })
        .then(() => {
          setEntries((prev) =>
            prev.map((e) =>
              e.uid === uid && e.status === 'uploading'
                ? { ...e, status: 'success', percent: 100 }
                : e
            )
          );
        })
        .catch((error: unknown) => {
          setEntries((prev) =>
            prev.map((e) => {
              if (e.uid !== uid || e.status !== 'uploading') return e;
              const aborted =
                controller.signal.aborted ||
                (error instanceof DOMException && error.name === 'AbortError');
              return aborted
                ? { ...e, status: 'idle', percent: 0 }
                : { ...e, status: 'error' };
            })
          );
        })
        .finally(() => {
          controllers.current.delete(uid);
          drain();
        });
    }

    function drain() {
      if (!mountedRef.current || latestExecutor.current == null) {
        pendingFiles.current.length = 0;
        pendingUids.current.clear();
        return;
      }
      while (
        pendingFiles.current.length > 0 &&
        controllers.current.size < latestConcurrency.current
      ) {
        const queued = pendingFiles.current.shift()!;
        const queuedEntry = entriesRef.current.find((e) => e.file === queued);
        pendingUids.current.delete(
          queuedEntry ? queuedEntry.uid : uidFor(queued)
        );
        if (queuedEntry && !controllers.current.has(queuedEntry.uid)) {
          startUpload(queued, queuedEntry);
        }
      }
    }

    attemptedUids.current.add(entry.uid);
    pendingUids.current.add(entry.uid);
    pendingFiles.current.push(file);
    drain();
  }, [entriesRef, latestConcurrency, latestExecutor]);

  useEffect(() => {
    if (!tracking) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- controlled value/tracking sync; entries mirror the external value and must reset when tracking turns off.
      setEntries((prev) => (prev.length > 0 ? [] : prev));
      return;
    }
    const liveUids = new Set(value.map((item) => uidFor(item)));
    attemptedUids.current.forEach((uid) => {
      if (!liveUids.has(uid)) attemptedUids.current.delete(uid);
    });
    sizeRejected.current.forEach((_message, file) => {
      if (!liveUids.has(uidFor(file))) sizeRejected.current.delete(file);
    });
    setEntries((prev) => {
      if (prev.length === 0 && value.length === 0) return prev;
      const byItem = new Map(prev.map((e) => [e.file, e] as const));
      let changed = value.length !== prev.length;
      const next = value.map((item) => {
        const existing = byItem.get(item);
        if (existing) {
          byItem.delete(item);
          if (item instanceof File) return existing;
          const status = item.status ?? 'success';
          const percent = clampPercent(item.percent ?? 0);
          if (existing.status === status && existing.percent === percent) {
            return existing;
          }
          changed = true;
          return { ...existing, status, percent };
        }
        changed = true;
        if (!(item instanceof File)) {
          return {
            uid: uidFor(item),
            file: item,
            status: item.status ?? 'success',
            percent: clampPercent(item.percent ?? 0),
          };
        }
        const rejected = sizeRejected.current.get(item);
        return rejected != null
          ? {
              uid: uidFor(item),
              file: item,
              status: 'error' as const,
              percent: 0,
              error: rejected,
            }
          : { uid: uidFor(item), file: item, status: 'idle' as const, percent: 0 };
      });
      return changed || byItem.size > 0 ? next : prev;
    });
  }, [value, tracking]);

  useEffect(() => {
    if (!armed || manual) return;
    entries.forEach((e) => {
      if (e.file instanceof File && e.status === 'idle' && !attemptedUids.current.has(e.uid)) {
        runUpload(e.file);
      }
    });
  }, [entries, armed, manual, runUpload]);

  useEffect(() => {
    const emit = latestOnStatusChange.current;
    if (!emit || !tracking) return;
    emit(entries.map(({ file, status, percent, error }) => ({ file, status, percent, error })));
  }, [entries, tracking, latestOnStatusChange]);

  useImperativeHandle(
    ref,
    () => ({
      upload: (file?: File) => {
        if (file !== undefined) {
          runUpload(file);
          return;
        }
        entriesRef.current.forEach((e) => {
          if (
            e.file instanceof File &&
            (e.status === 'idle' || e.status === 'error')
          ) {
            runUpload(e.file);
          }
        });
      },
      uploadAll: () => {
        entriesRef.current.forEach((e) => {
          if (e.file instanceof File && e.status !== 'uploading') {
            runUpload(e.file);
          }
        });
      },
      abort: () => {
        pendingFiles.current.length = 0;
        pendingUids.current.clear();
        controllers.current.forEach((controller) => controller.abort());
      },
      clear: () => {
        pendingFiles.current.length = 0;
        pendingUids.current.clear();
        controllers.current.forEach((controller) => controller.abort());
        controllers.current.clear();
        if (mountedRef.current) latestOnChange.current([]);
      },
    }),
    [runUpload, entriesRef, latestOnChange]
  );

  const abortEntry = useCallback((file: UploadValueItem) => {
    const entry = entriesRef.current.find((e) => e.file === file);
    if (!entry) return;
    if (pendingUids.current.has(entry.uid)) {
      const index = pendingFiles.current.indexOf(file as File);
      if (index !== -1) pendingFiles.current.splice(index, 1);
      pendingUids.current.delete(entry.uid);
      return;
    }
    controllers.current.get(entry.uid)?.abort();
  }, [entriesRef]);

  const removeFile = useCallback(
    (file: UploadValueItem) => {
      abortEntry(file);
      if (!mountedRef.current) return;
      onChange(latestValue.current.filter((f) => f !== file));
    },
    [abortEntry, latestValue, onChange]
  );

  const retryFile = useCallback(
    (file: UploadValueItem) => {
      if (!(file instanceof File)) return;
      if (entriesRef.current.find((e) => e.file === file)?.status !== 'error') return;
      runUpload(file);
    },
    [runUpload, entriesRef]
  );

  const commit = useCallback(
    (picked: File[]) => {
      if (picked.length === 0) return;

      const emit = (kept: File[]) => {
        if (kept.length === 0) return;
        const cap = resolveMaxSize(maxSize);
        if (cap != null) {
          kept.forEach((file) => {
            if (file.size > cap) {
              sizeRejected.current.set(file, sizeErrorMessage(file, cap));
            } else {
              sizeRejected.current.delete(file);
            }
          });
        } else {
          sizeRejected.current.clear();
        }
        const next = multiple ? [...latestValue.current, ...kept] : kept;
        onChange(maxCount == null ? next : next.slice(0, maxCount));
      };

      if (!beforeUpload) {
        emit(picked);
        return;
      }
      Promise.all(picked.map((file) => Promise.resolve(beforeUpload(file))))
        .then((verdicts) => {
          emit(picked.filter((_, index) => verdicts[index]));
        })
        .catch(() => undefined);
    },
    [multiple, maxCount, maxSize, beforeUpload, onChange, latestValue]
  );

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const directoryAttributes: { webkitdirectory?: string; directory?: string } =
    directory ? { webkitdirectory: '', directory: '' } : {};

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    inputRef.current?.click();
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      commit(Array.from(e.target.files || []));
      e.target.value = '';
    },
    [commit]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = Array.from(e.dataTransfer.files);
      commit(accept ? dropped.filter((file) => matchesAccept(file, accept)) : dropped);
    },
    [commit, accept]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const files = Array.from(e.clipboardData.files);
      if (files.length === 0) return;
      e.preventDefault();
      commit(accept ? files.filter((file) => matchesAccept(file, accept)) : files);
    },
    [commit, accept]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setDragOver(false);
  }, []);

  return (
    <>
      <div
        data-slot='drop-zone'
        aria-label={strings.label}
        {...rest}
        x-class={[
          zoneBase,
          droppable ? dropArea : clickArea,
          classNames?.trigger,
          className,
        ]}
        data-dragover={droppable && dragOver ? 'true' : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDrop={droppable ? handleDrop : undefined}
        onDragOver={droppable ? handleDragOver : undefined}
        onDragEnter={droppable ? handleDragEnter : undefined}
        onDragLeave={droppable ? handleDragLeave : undefined}
        onPaste={paste ? handlePaste : undefined}
        role="button"
        tabIndex={0}
      >
        <input
          ref={inputRef}
          x-class={[hiddenInput]}
          type="file"
          accept={accept}
          multiple={multiple}
          {...directoryAttributes}
          onChange={handleChange}
          hidden
        />
        {children || (
          <>
            <svg data-slot='icon' x-class={[iconStyle]} width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <div data-slot='hint'>{droppable ? strings.hint : strings.clickHint}</div>
          </>
        )}
      </div>
      {listEnabled && entries.length > 0 && (
        <UploadList
          entries={entries}
          classNames={classNames}
          listType={listType}
          removeLabel={removeLabel}
          onPreview={onPreview}
          itemRender={
            typeof showUploadList === 'object' ? showUploadList.itemRender : undefined
          }
          onRemove={removeFile}
          onRetry={retryFile}
          onCancel={removeFile}
        />
      )}
    </>
  );
}

export type { UploadCoreProps };
