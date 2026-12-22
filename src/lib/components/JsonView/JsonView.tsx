import type { ComponentPropsWithoutRef } from 'react';

import { css } from '@linaria/core';
import { useCallback, useId, useState } from 'react';

import { CopyIconButton } from '../../utils/copy-icon-button';
import { DisclosureChevron } from '../../utils/disclosure-chevron';
import { chevronPair } from '../../utils/timeline-skin';

import { useStrings } from '../LocaleProvider';
import { formatString } from '../LocaleProvider/locale';

import {
  JSON_VIEW_MAX_ENTRIES,
  formatJsonLeaf,
  getJsonValueKind,
  jsonEntries,
  sliceEntries,
} from './json-view-utils';

type MoreLabelFn = (count: number) => string;

type JsonViewProps = {
  data: unknown;
  defaultExpandedDepth?: number;
  copyable?: boolean;
  copyLabel?: string;
  moreLabel?: MoreLabelFn;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const wrapper = css`
  position: relative;
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  line-height: var(--haze-leading-relaxed);
  color: var(--haze-color-text);
  background: var(--haze-color-bg);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  padding: var(--haze-space-3);
  overflow-x: auto;
`;

const line = css`
  display: block;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  min-width: 0;
`;

const keyStyle = css`
  color: var(--haze-color-text-secondary);
`;

const punct = css`
  color: var(--haze-color-text-muted);
`;

const leafString = css`
  color: var(--haze-color-success);
`;

const leafNumber = css`
  color: var(--haze-color-primary);
`;

const leafBoolean = css`
  color: var(--haze-color-warning);
`;

const leafNullish = css`
  color: var(--haze-color-text-muted);
`;

type LeafKind = 'string' | 'number' | 'boolean' | 'null' | 'undefined' | 'other';

const leafColors: Record<LeafKind, string> = {
  string: leafString,
  number: leafNumber,
  boolean: leafBoolean,
  null: leafNullish,
  undefined: leafNullish,
  other: leafNullish,
};

const toggle = css`
  display: inline-flex;
  align-items: baseline;
  gap: var(--haze-space-1);
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: inherit;
  text-align: start;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--haze-color-focus-ring);
    outline-offset: 2px;
    border-radius: var(--haze-radius-sm);
  }
`;

const chevron = css`
  flex-shrink: 0;
  align-self: center;
  transition: transform var(--haze-duration-fast) var(--haze-ease);
`;

const childrenBlock = css`
  padding-inline-start: var(--haze-space-4);
  border-inline-start: 1px solid var(--haze-color-border);
`;

const moreRow = css`
  color: var(--haze-color-text-muted);
  user-select: none;
`;

const copyBtn = css`
  position: absolute;
  top: var(--haze-space-2);
  inset-inline-end: var(--haze-space-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--haze-space-6);
  height: var(--haze-space-6);
  padding: 0;
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-sm);
  background: var(--haze-color-bg);
  color: var(--haze-color-text-muted);
  cursor: pointer;

  &:hover {
    color: var(--haze-color-text);
    border-color: var(--haze-color-border-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--haze-color-focus-ring);
    outline-offset: 1px;
  }
`;

const copyBtnCopied = css`
  color: var(--haze-color-success);
  border-color: var(--haze-color-success);
`;

type JsonNodeProps = {
  name: string | null;
  value: unknown;
  depth: number;
  path: string;
  defaultExpandedDepth: number;
  moreLabel: MoreLabelFn;
  overrides: Map<string, boolean>;
  onToggle: (path: string, defaultCollapsed: boolean) => void;
  ancestors: readonly unknown[];
};

function JsonNode({
  name,
  value,
  depth,
  path,
  defaultExpandedDepth,
  moreLabel,
  overrides,
  onToggle,
  ancestors,
}: JsonNodeProps) {
  const childrenId = useId();
  const kind = getJsonValueKind(value);
  const isBranch = kind === 'array' || kind === 'object';

  const keyPrefix =
    name === null ? null : (
      <>
        <span data-slot="key" x-class={[keyStyle]}>{name}</span>
        <span data-slot="punctuation" x-class={[punct]}>: </span>
      </>
    );

  if (!isBranch) {
    const leafKind = kind;
    return (
      <div data-slot="line" x-class={[line]}>
        {keyPrefix}
        <span data-slot="value" x-class={[leafColors[leafKind]]}>{formatJsonLeaf(value, leafKind)}</span>
      </div>
    );
  }

  if (ancestors.includes(value)) {
    return (
      <div data-slot="line" x-class={[line]}>
        {keyPrefix}
        <span data-slot="value" x-class={[leafNullish]}>…</span>
      </div>
    );
  }

  const entries = jsonEntries(value);
  const open = kind === 'array' ? '[' : '{';
  const close = kind === 'array' ? ']' : '}';

  if (entries.length === 0) {
    return (
      <div data-slot="line" x-class={[line]}>
        {keyPrefix}
        <span data-slot="punctuation" x-class={[punct]}>
          {open}
          {close}
        </span>
      </div>
    );
  }

  const defaultCollapsed = depth >= defaultExpandedDepth;
  const collapsed = overrides.get(path) ?? defaultCollapsed;

  if (collapsed) {
    return (
      <div data-slot="line" x-class={[line]}>
        <button
          type='button'
          data-slot="expand-button"
          x-class={[toggle]}
          aria-expanded={false}
          onClick={() => onToggle(path, defaultCollapsed)}
        >
          <span data-slot="icon" x-class={[chevron]}>
            <DisclosureChevron size={12} />
          </span>
          {keyPrefix}
          <span data-slot="punctuation" x-class={[punct]}>
            {open} … {close}
          </span>
        </button>
      </div>
    );
  }

  const { visible, hiddenCount } = sliceEntries(entries, JSON_VIEW_MAX_ENTRIES);
  const childAncestors = [...ancestors, value];

  return (
    <div data-slot="node">
      <div data-slot="line" x-class={[line]}>
        <button
          type='button'
          data-slot="expand-button"
          x-class={[toggle]}
          aria-expanded={true}
          aria-controls={childrenId}
          onClick={() => onToggle(path, defaultCollapsed)}
        >
          <span data-slot="icon" x-class={[chevron, chevronPair.open]}>
            <DisclosureChevron size={12} />
          </span>
          {keyPrefix}
          <span data-slot="punctuation" x-class={[punct]}>{open}</span>
        </button>
      </div>
      <div id={childrenId} data-slot="content" x-class={[childrenBlock]}>
        {visible.map(([childKey, childValue]) => (
          <JsonNode
            key={childKey}
            name={childKey}
            value={childValue}
            depth={depth + 1}
            path={`${path}${JSON.stringify(childKey)}`}
            defaultExpandedDepth={defaultExpandedDepth}
            moreLabel={moreLabel}
            overrides={overrides}
            onToggle={onToggle}
            ancestors={childAncestors}
          />
        ))}
        {hiddenCount > 0 && (
          <div data-slot="more-row" x-class={[line, moreRow]}>… {moreLabel(hiddenCount)}</div>
        )}
      </div>
      <div data-slot="line" x-class={[line]}>
        <span data-slot="punctuation" x-class={[punct]}>{close}</span>
      </div>
    </div>
  );
}

export default function JsonView({
  data,
  defaultExpandedDepth = Infinity,
  copyable = false,
  copyLabel,
  moreLabel,
  className,
  ...rest
}: JsonViewProps) {
  const strings = useStrings('jsonView');
  const resolvedMoreLabel: MoreLabelFn =
    moreLabel ?? ((count) => formatString(strings.more, { count }));

  const [overrides, setOverrides] = useState<Map<string, boolean>>(() => new Map());

  const onToggle = useCallback((path: string, defaultCollapsed: boolean) => {
    setOverrides((prev) => {
      const next = new Map(prev);
      const effective = next.get(path) ?? defaultCollapsed;
      next.set(path, !effective);
      return next;
    });
  }, []);

  const copyValue = () => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  return (
    <div data-slot="json-view" x-class={[wrapper, className]} {...rest}>
      {copyable && (
        <CopyIconButton
          label={copyLabel ?? strings.copy}
          getValue={copyValue}
          className={copyBtn}
          copiedClassName={copyBtnCopied}
        />
      )}
      <JsonNode
        name={null}
        value={data}
        depth={0}
        path='$'
        defaultExpandedDepth={defaultExpandedDepth}
        moreLabel={resolvedMoreLabel}
        overrides={overrides}
        onToggle={onToggle}
        ancestors={[]}
      />
    </div>
  );
}

export type { JsonViewProps, MoreLabelFn };
