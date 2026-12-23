import type { ReactNode, Ref } from 'react';

import { useState, useCallback, useEffect, useRef } from 'react';
import { css } from '@linaria/core';

import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';
import { useMergedRefs } from '../../utils/refs';
import { fieldBareInner, fieldChrome, focusWithinRing } from '../../utils/field-skin';
import { listWrap, removeBtn, tag, tagFieldContainer } from '../../utils/tag-skin';
import TagRemoveButton from '../../utils/tag-remove-button';

type TagSlot = {
  tag: string;
  index: number;
  removeLabel: string;
  onRemove: () => void;
};

type TagListSlot = {
  count: number;
  onMove: (from: number, to: number) => void;
};

type FieldBridgeProps = {
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  ref?: Ref<HTMLInputElement>;
};

type TagInputCoreProps = {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  renderTag?: (slot: TagSlot) => ReactNode;
  wrapTagList?: (list: ReactNode, slot: TagListSlot) => ReactNode;
  className?: string;
} & FieldBridgeProps;

const inputEl = css`
  flex: 1;
  min-width: var(--haze-space-16);
  background: none;
  font-size: var(--haze-text-sm);
  padding: 0;
`;

export default function TagInputCore({
  value: tags,
  onChange,
  placeholder,
  maxTags,
  disabled,
  renderTag,
  wrapTagList,
  className,
  id,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedby,
  ref,
}: TagInputCoreProps) {
  const [inputValue, setInputValue] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const setInputRef = useMergedRefs(inputRef, ref);
  const pendingFocusRef = useRef<number | null>(null);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (pending === null) return;
    pendingFocusRef.current = null;
    if (tags.length === 0) {
      inputRef.current?.focus();
      return;
    }
    const index = Math.min(pending, tags.length - 1);
    const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>(
      'li > button'
    );
    buttons?.[index]?.focus();
  }, [tags]);

  const addTag = useCallback(
    (tag: string) => {
      const trimmed = tag.trim();
      if (!trimmed || tags.includes(trimmed)) return;
      if (maxTags && tags.length >= maxTags) return;
      const next = [...tags, trimmed];
      onChange(next);
      setInputValue('');
    },
    [tags, maxTags, onChange]
  );

  const removeTag = useCallback(
    (index: number) => {
      const next = tags.filter((_, i) => i !== index);
      onChange(next);
      pendingFocusRef.current = next.length === 0 ? 0 : Math.min(index, next.length - 1);
    },
    [tags, onChange]
  );

  const moveTag = useCallback(
    (from: number, to: number) => {
      if (from === to) return;
      const next = [...tags];
      const [moved] = next.splice(from, 1);
      if (moved === undefined) return;
      next.splice(to, 0, moved);
      onChange(next);
    },
    [tags, onChange]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const strings = useStrings('tagInput');
  const baseLabel = placeholder || strings.placeholder;
  const tagCount = formatString(
    tags.length === 1 ? strings.tagCountSingular : strings.tagCount,
    { count: tags.length }
  );

  const tagList = (
    <ul data-slot="list" x-class={[listWrap]}>
      {/* eslint-disable-next-line react-hooks/refs -- removeTag closes over latest refs and is only invoked from event handlers. */}
      {tags.map((t, i) => {
        const removeLabel = formatString(strings.removeTag, { tag: t });
        return renderTag ? (
          renderTag({
            tag: t,
            index: i,
            removeLabel,
            onRemove: () => removeTag(i),
          })
        ) : (
          <li key={i} data-slot="item" x-class={[tag]}>
            {t}
            <TagRemoveButton
              className={removeBtn}
              removeLabel={removeLabel}
              onRemove={() => removeTag(i)}
              disabled={disabled}
            />
          </li>
        );
      })}
    </ul>
  );

  return (
    <div ref={containerRef} data-slot="tag-input" x-class={[fieldChrome, focusWithinRing, tagFieldContainer, className]}>
      {wrapTagList
        ? wrapTagList(tagList, { count: tags.length, onMove: moveTag })
        : tagList}
      <input
        ref={setInputRef}
        data-slot="input"
        x-class={[fieldBareInner, inputEl]}
        id={id}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : undefined}
        aria-label={tags.length > 0 ? `${baseLabel}, ${tagCount}` : baseLabel}
        disabled={disabled}
      />
    </div>
  );
}

export type { TagInputCoreProps, TagSlot, TagListSlot, FieldBridgeProps };
