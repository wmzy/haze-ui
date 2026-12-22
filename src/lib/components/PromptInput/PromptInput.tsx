import type {
  ComponentPropsWithoutRef,
  Dispatch,
  KeyboardEvent,
  SetStateAction,
} from 'react';
import type { ControlOrValue } from 'react-use-control';
import type { SuggestMarker } from '../../utils/suggest-marker';

import { css } from '@linaria/core';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useControl } from 'react-use-control';

import { useFloating } from '../../utils/floating';
import { fieldBareInner, fieldChrome, focusWithinRing } from '../../utils/field-skin';
import { listWrap, removeBtn, tag as tagStyle, tagFieldContainer } from '../../utils/tag-skin';
import { SuggestListbox, useSuggestField, useSuggestWiring } from '../../utils/suggest-listbox';
import { useTextareaSuggest } from '../../utils/use-textarea-suggest';
import { useAutosizeTextarea } from '../../hooks/useAutosizeTextarea';
import { useMergedRefs } from '../../utils/refs';
import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';
import TagRemoveButton from '../../utils/tag-remove-button';

type PromptInputProps = {
  value?: ControlOrValue<string>;
  onChange?: (value: string) => void;
  tags?: ControlOrValue<string[]>;
  onTagsChange?: (tags: string[]) => void;
  triggers?: string[];
  getSuggestions?: (
    trigger: string,
    query: string
  ) => string[] | Promise<string[]>;
  onSubmit?: () => void;
  submitKey?: 'enter' | 'mod-enter';
  placeholder?: string;
  disabled?: boolean;
  maxRows?: number;
  className?: string;
} & Omit<
  ComponentPropsWithoutRef<'textarea'>,
  'value' | 'onChange' | 'placeholder' | 'className' | 'style' | 'rows'
>;

const container = css`
  position: relative;
  width: 100%;
  box-sizing: border-box;
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);

  &:hover {
    border-color: var(--haze-color-border-hover);
  }
`;

const containerDisabled = css`
  opacity: 0.5;
  cursor: not-allowed;

  &:hover {
    border-color: var(--haze-color-border);
  }
`;

const textareaClass = css`
  flex: 1;
  min-width: 8rem;
  background: none;
  resize: none;
  overflow-y: auto;
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  padding: 0;

  &::placeholder {
    color: var(--haze-color-text-muted);
  }
`;

const listMaxHeight = css`
  max-height: var(--haze-prompt-input-list-max-height, 200px);
`;

export default function PromptInput({
  value: valueControl,
  onChange,
  tags: tagsControl,
  onTagsChange,
  triggers = ['@'],
  getSuggestions,
  onSubmit,
  submitKey = 'enter',
  placeholder,
  disabled,
  maxRows,
  className,
  'aria-label': ariaLabel,
  ...rest
}: PromptInputProps) {
  const strings = useStrings('promptInput');
  const [value, setValue] = useControl(valueControl, '');
  const [tags, setTags] = useControl(tagsControl, []);

  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const id = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const activeRowRef = useRef<HTMLDivElement>(null);
  const requestSeqRef = useRef(0);

  const completionEnabled = Boolean(getSuggestions && triggers.length > 0);

  const suggest = useTextareaSuggest({
    enabled: completionEnabled,
    triggers,
    textareaRef,
    value,
  });
  const { marker, markerKey, highlightIndex } = suggest;

  const open =
    completionEnabled && marker !== null && dismissedKey !== markerKey;

  const [prevMarker, setPrevMarker] = useState(marker);
  if (marker !== prevMarker) {
    setPrevMarker(marker);
    setDismissedKey(null);
  }

  const setOpen = useCallback<Dispatch<SetStateAction<boolean>>>(
    (next) => {
      if (next === false) setDismissedKey(markerKey);
    },
    [markerKey]
  );

  const floating = useFloating({
    open,
    setOpen,
    triggerRef: textareaRef,
    panelRef,
    animated: true,
  });

  const { activeDescendant } = useSuggestWiring({
    open,
    shown: floating.shown,
    current: suggestions[highlightIndex],
    highlightIndex,
    id,
    rowRef: activeRowRef,
  });

  const { ref: autosizeRef, resize } = useAutosizeTextarea({ maxRows });
  const textareaRefs = useMergedRefs(textareaRef, autosizeRef);
  useEffect(() => {
    resize();
  }, [value, maxRows, disabled, resize]);

  const label = ariaLabel ?? placeholder ?? strings.label;

  const fetchSuggestions = (atMarker: SuggestMarker | null) => {
    const seq = ++requestSeqRef.current;
    if (!atMarker || !getSuggestions) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    const result = getSuggestions(atMarker.trigger, atMarker.query);
    if (Array.isArray(result)) {
      setSuggestions(result);
      setLoading(false);
      return;
    }
    setLoading(true);
    void result.then(
      (list) => {
        if (requestSeqRef.current !== seq) return;
        setSuggestions(list);
        setLoading(false);
      },
      () => {
        if (requestSeqRef.current !== seq) return;
        setSuggestions([]);
        setLoading(false);
      }
    );
  };

  const updateText = (next: string) => {
    setValue(next);
    onChange?.(next);
  };

  const updateTags = (next: string[]) => {
    setTags(next);
    onTagsChange?.(next);
  };

  const { commit: commitSuggestion, handleChange, handleSelect } = useSuggestField({
    suggest,
    textareaRef,
    value,
    onText: updateText,
    onSync: fetchSuggestions,
  });

  const insertSuggestion = (suggestion: string) => {
    if (!marker) return;
    commitSuggestion(suggestion);
    fetchSuggestions(null);
    setDismissedKey(null);
  };

  const submit = () => {
    if (disabled || !value.trim()) return;
    onSubmit?.();
    setValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const consumed = suggest.handleListKeyDown(e, {
      open,
      optionCount: suggestions.length,
      onCommit: (index) => {
        const selected = suggestions[index];
        if (selected !== undefined) insertSuggestion(selected);
      },
      onEscape: () => setDismissedKey(markerKey),
    });
    if (consumed) return;
    if (e.key === 'Backspace' && value === '' && tags.length > 0) {
      e.preventDefault();
      updateTags(tags.slice(0, -1));
      return;
    }
    const mod = e.metaKey || e.ctrlKey;
    const wantsSubmit =
      submitKey === 'mod-enter'
        ? mod && e.key === 'Enter'
        : e.key === 'Enter' && !mod && !e.shiftKey;
    if (wantsSubmit) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div
      data-slot='prompt-input'
      role={completionEnabled ? 'combobox' : undefined}
      aria-expanded={completionEnabled ? open : undefined}
      aria-haspopup={completionEnabled ? 'listbox' : undefined}
      aria-controls={completionEnabled ? id : undefined}
      aria-label={label}
      x-class={[fieldChrome, focusWithinRing, tagFieldContainer, container, disabled && containerDisabled, className]}
    >
      {tags.length > 0 && (
        <ul data-slot='list' x-class={[listWrap]}>
          {tags.map((tag, i) => (
            <li key={`${tag}:${i}`} data-slot='tag' x-class={[tagStyle]}>
              {tag}
              <TagRemoveButton
                className={removeBtn}
                removeLabel={formatString(strings.removeTag, { tag })}
                onRemove={() => updateTags(tags.filter((_, j) => j !== i))}
                disabled={disabled}
              />
            </li>
          ))}
        </ul>
      )}
      <textarea
        ref={textareaRefs}
        data-slot='input'
        rows={1}
        style={completionEnabled ? floating.triggerStyle : undefined}
        x-class={[fieldBareInner, textareaClass]}
        value={value}
        placeholder={placeholder}
        aria-label={label}
        aria-autocomplete={completionEnabled ? 'list' : undefined}
        aria-controls={completionEnabled ? id : undefined}
        aria-activedescendant={activeDescendant}
        disabled={disabled}
        onChange={handleChange}
        onSelect={handleSelect}
        onKeyDown={handleKeyDown}
        onPointerDown={
          completionEnabled ? floating.onTriggerPointerDown : undefined
        }
        {...rest}
      />
      {completionEnabled && (
        <SuggestListbox
          behavior={floating}
          panelRef={panelRef}
          id={id}
          rows={suggestions.map((suggestion) => ({ value: suggestion }))}
          highlightIndex={highlightIndex}
          rowRef={activeRowRef}
          onCommit={(index) => {
            const selected = suggestions[index];
            if (selected !== undefined) insertSuggestion(selected);
          }}
          emptyText={strings.noMatch}
          loadingText={loading ? strings.loading : undefined}
          heightCapClass={listMaxHeight}
        />
      )}
    </div>
  );
}

export type { PromptInputProps };
