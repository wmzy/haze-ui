import { useRef, useState } from 'react';

import { css } from '@linaria/core';

import { InputCore } from '../Input';

type CellEditorProps = {
  kind: 'text' | 'number';
  value: unknown;
  ariaLabel: string;
  onSave: (next: string | number | null) => void;
  onCancel: () => void;
};

const editorInput = css`
  min-width: 0;
  margin-block: calc(-1 * var(--haze-space-1));
`;

function seedDraft(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  return '';
}

export default function CellEditor({
  kind,
  value,
  ariaLabel,
  onSave,
  onCancel,
}: CellEditorProps) {
  const [draft, setDraft] = useState(() => seedDraft(value));
  const settled = useRef(false);

  const settle = (save: boolean) => {
    if (settled.current) return;
    settled.current = true;
    if (!save) {
      onCancel();
      return;
    }
    if (kind === 'number') {
      onSave(draft.trim() === '' ? null : Number(draft));
    } else {
      onSave(draft);
    }
  };

  return (
    <InputCore
      size='sm'
      type={kind === 'number' ? 'number' : 'text'}
      className={editorInput}
      autoFocus
      aria-label={ariaLabel}
      value={draft}
      onChange={setDraft}
      onFocus={(event) => event.target.select()}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          settle(true);
          event.currentTarget.closest('td')?.focus();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          settle(false);
          event.currentTarget.closest('td')?.focus();
        }
      }}
      onBlur={() => settle(true)}
    />
  );
}

export type { CellEditorProps };
