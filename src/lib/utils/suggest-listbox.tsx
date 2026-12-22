import type { ChangeEvent, Ref, RefObject, SyntheticEvent } from 'react';
import type { FloatingBehavior } from './floating';
import type { SuggestMarker } from './suggest-marker';
import type { useTextareaSuggest } from './use-textarea-suggest';

import { FloatingPanel } from './floating';
import { pickerPanelWidth } from './picker-trigger';
import {
  suggestHintRow,
  suggestListbox,
  suggestOption,
  suggestOptionHighlighted,
} from './suggest-list-skin';
import { spliceToken, suggestOptionId } from './suggest-marker';
import { useHighlightScroll } from './use-highlight-scroll';


type SuggestRow = {
  value: string;
  label?: string;
};

type SuggestListboxProps = {
  behavior: FloatingBehavior;
  panelRef: Ref<HTMLDivElement>;
  id: string;
  rows: SuggestRow[];
  highlightIndex: number;
  rowRef: Ref<HTMLDivElement>;
  onCommit: (index: number) => void;
  emptyText: string;
  loadingText?: string;
  heightCapClass?: string;
};

export function SuggestListbox({
  behavior,
  panelRef,
  id,
  rows,
  highlightIndex,
  rowRef,
  onCommit,
  emptyText,
  loadingText,
  heightCapClass,
}: SuggestListboxProps) {
  return (
    <FloatingPanel
      ref={panelRef}
      behavior={behavior}
      placement="bottom-span"
      id={id}
      role="listbox"
      visualClass={[pickerPanelWidth, suggestListbox, heightCapClass]
        .filter(Boolean)
        .join(' ')}
    >
      {loadingText !== undefined ? (
        <div
          role="option"
          data-slot="loading"
          aria-selected="false"
          aria-disabled="true"
          x-class={[suggestHintRow]}
        >
          {loadingText}
        </div>
      ) : rows.length === 0 ? (
        <div
          role="option"
          data-slot="empty"
          aria-selected="false"
          aria-disabled="true"
          x-class={[suggestHintRow]}
        >
          {emptyText}
        </div>
      ) : (
        rows.map((row, i) => (
          <div
            key={`${row.value}:${i}`}
            role="option"
            data-slot="option"
            id={suggestOptionId(id, i)}
            aria-selected={i === highlightIndex}
            aria-setsize={rows.length}
            aria-posinset={i + 1}
            ref={i === highlightIndex ? rowRef : undefined}
            x-class={[suggestOption, i === highlightIndex && suggestOptionHighlighted]}
            onClick={() => onCommit(i)}
          >
            {row.label ?? row.value}
          </div>
        ))
      )}
    </FloatingPanel>
  );
}

type SuggestController = ReturnType<typeof useTextareaSuggest>;

type UseSuggestFieldOptions = {
  suggest: SuggestController;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onText: (text: string) => void;
  onSync: (marker: SuggestMarker | null) => void;
};

// eslint-disable-next-line react-refresh/only-export-components -- hook 与 SuggestListbox 同文件是 floating.tsx / ToastContainer 同款 suppression：事件半边与渲染半边共享 SuggestRow/私有类型，拆文件会迫使类型公开或复制。
export function useSuggestField({
  suggest,
  textareaRef,
  value,
  onText,
  onSync,
}: UseSuggestFieldOptions) {
  const commit = (word: string) => {
    const { marker } = suggest;
    if (!marker) return;
    const text = textareaRef.current?.value ?? value;
    const spliced = spliceToken(text, marker, `${marker.trigger}${word} `);
    onText(spliced.text);
    suggest.stageCaretRestore(spliced.caret);
    suggest.setMarker(null);
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onText(e.target.value);
    onSync(suggest.syncFromCaret(e.target.value, e.target.selectionStart));
  };

  const handleSelect = (e: SyntheticEvent<HTMLTextAreaElement>) => {
    onSync(
      suggest.syncFromCaret(e.currentTarget.value, e.currentTarget.selectionStart)
    );
  };

  return { commit, handleChange, handleSelect };
}

type UseSuggestWiringOptions = {
  open: boolean;
  shown: boolean;
  current: unknown;
  highlightIndex: number;
  id: string;
  rowRef: RefObject<HTMLDivElement | null>;
};

// eslint-disable-next-line react-refresh/only-export-components -- 同 useSuggestField：hook 与渲染半边同文件的定向 suppression。
export function useSuggestWiring({
  open,
  shown,
  current,
  highlightIndex,
  id,
  rowRef,
}: UseSuggestWiringOptions) {
  useHighlightScroll({
    shown,
    highlightIndex,
    virtualized: false,
    rowRef,
  });

  const activeDescendant =
    open && current !== undefined ? suggestOptionId(id, highlightIndex) : undefined;

  return { activeDescendant };
}
