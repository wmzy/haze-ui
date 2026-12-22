import type { ComponentPropsWithoutRef, KeyboardEvent, Ref } from 'react';

import { css } from '@linaria/core';
import { useId, useRef } from 'react';
import { useControl } from 'react-use-control';

import { useFloating } from '../../utils/floating';
import {
  fieldChrome,
  fieldResizeHandle,
  fieldSizes,
  nativeFieldChrome,
} from '../../utils/field-skin';
import { SuggestListbox, useSuggestField, useSuggestWiring } from '../../utils/suggest-listbox';
import { useTextareaSuggest } from '../../utils/use-textarea-suggest';
import { useMergedRefs } from '../../utils/refs';
import { useStrings } from '../LocaleProvider';

export type MentionsOption = {
  value: string;
  label?: string;
};

type MentionsCoreProps = {
  value: string;
  onChange: (value: string) => void;
  options: MentionsOption[];
  trigger?: string;
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLTextAreaElement>;
} & Omit<
  ComponentPropsWithoutRef<'textarea'>,
  'value' | 'onChange' | 'placeholder' | 'className' | 'style'
>;

const wrapper = css`
  position: relative;
  display: inline-block;
  width: 100%;
`;

const borderBox = css`
  box-sizing: border-box;
`;

const listMaxHeight = css`
  max-height: 200px;
`;

export default function MentionsCore({
  value,
  onChange,
  options,
  trigger = '@',
  placeholder,
  className,
  'aria-label': ariaLabel,
  ref,
  ...rest
}: MentionsCoreProps) {
  const strings = useStrings('mentions');
  const [open, setOpen] = useControl(undefined, false);
  const id = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const setTextareaRef = useMergedRefs(textareaRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const activeRowRef = useRef<HTMLDivElement>(null);

  const suggest = useTextareaSuggest({
    enabled: true,
    triggers: [trigger],
    textareaRef,
    value,
  });
  const { marker, highlightIndex } = suggest;

  const floating = useFloating({
    open,
    setOpen,
    triggerRef: textareaRef,
    panelRef,
    animated: true,
  });

  const filtered = marker
    ? options.filter((o) => {
        const q = marker.query.toLowerCase();
        return (
          o.value.toLowerCase().startsWith(q) ||
          (o.label?.toLowerCase().startsWith(q) ?? false)
        );
      })
    : [];

  const { activeDescendant } = useSuggestWiring({
    open,
    shown: floating.shown,
    current: filtered[highlightIndex],
    highlightIndex,
    id,
    rowRef: activeRowRef,
  });

  const { commit: commitMention, handleChange, handleSelect } = useSuggestField({
    suggest,
    textareaRef,
    value,
    onText: onChange,
    onSync: (next) => setOpen(next !== null),
  });

  const insertMention = (optionToInsert: MentionsOption) => {
    if (!marker) return;
    commitMention(optionToInsert.value);
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    suggest.handleListKeyDown(e, {
      open,
      optionCount: filtered.length,
      onCommit: (index) => {
        const selected = filtered[index];
        if (selected !== undefined) insertMention(selected);
      },
      onEscape: () => setOpen(false),
    });
  };

  return (
    <div
      role="combobox"
      data-slot="mentions"
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-controls={id}
      aria-label={ariaLabel ?? placeholder ?? strings.label}
      x-class={[wrapper, className]}
    >
      <textarea
        ref={setTextareaRef}
        data-slot="input"
        style={floating.triggerStyle}
        aria-label={ariaLabel ?? placeholder ?? strings.label}
        aria-autocomplete="list"
        aria-controls={id}
        aria-activedescendant={activeDescendant}
        x-class={[fieldChrome, nativeFieldChrome, fieldSizes.md, fieldResizeHandle, borderBox]}
        value={value}
        placeholder={placeholder}
        onChange={handleChange}
        onSelect={handleSelect}
        onPointerDown={floating.onTriggerPointerDown}
        onKeyDown={handleKeyDown}
        {...rest}
      />
      <SuggestListbox
        behavior={floating}
        panelRef={panelRef}
        id={id}
        rows={filtered}
        highlightIndex={highlightIndex}
        rowRef={activeRowRef}
        onCommit={(index) => {
          const selected = filtered[index];
          if (selected !== undefined) insertMention(selected);
        }}
        emptyText={strings.noMatch}
        heightCapClass={listMaxHeight}
      />
    </div>
  );
}

export type { MentionsCoreProps };
