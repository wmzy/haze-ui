import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useId } from 'react';
import { useControl } from 'react-use-control';
import { css } from '@linaria/core';

import { useStrings } from '../LocaleProvider';
import { citationIndexBadge, citationLink } from '../../utils/citation-skin';
import { DisclosureChevron } from '../../utils/disclosure-chevron';
import { quietIconButton } from '../../utils/quiet-button-skin';
import { chevronPair } from '../../utils/timeline-skin';

type SourceItem = {
  id: string;
  title: ReactNode;
  url?: string;
  snippet?: ReactNode;
};

type SourcesProps = {
  items: SourceItem[];
  compact?: boolean;
  expanded?: ControlOrValue<readonly string[]>;
  label?: string;
  expandLabel?: string;
  collapseLabel?: string;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'ol'>, 'children'>;

const list = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
  color: var(--haze-color-text);
`;

const item = css`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  column-gap: var(--haze-space-2);
`;

const title = css`
  color: var(--haze-color-text);
`;

const toggleBtn = css`
  width: var(--haze-space-5);
  height: var(--haze-space-5);
  padding: 0;
  align-self: center;
  border-radius: var(--haze-radius-sm);
`;

const snippetBase = css`
  flex-basis: 100%;
  padding: var(--haze-space-1) var(--haze-space-2);
  border-inline-start: 2px solid var(--haze-color-border);
  color: var(--haze-color-text-secondary);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-relaxed);
  transition:
    opacity var(--haze-duration-fast) var(--haze-ease),
    visibility var(--haze-duration-fast) var(--haze-ease);
`;

const snippetHidden = css`
  opacity: 0;
  visibility: hidden;

  [data-haze-sources-item]:hover &,
  [data-haze-sources-item]:focus-within & {
    opacity: 1;
    visibility: visible;
  }
`;

const snippetShown = css`
  opacity: 1;
  visibility: visible;
`;

const compactNav = css`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--haze-space-1);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
`;

const compactBadge = css`
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  padding: 0 var(--haze-space-1);
  border-radius: var(--haze-radius-sm);
  color: var(--haze-color-text-muted);
  text-decoration: none;
  user-select: none;

  &:hover {
    color: var(--haze-color-primary);
    background: var(--haze-color-primary-subtle);
  }
`;

function compactBadgeLabel(itemTitle: ReactNode, number: number): string {
  return typeof itemTitle === 'string'
    ? `${number}. ${itemTitle}`
    : `[${number}]`;
}

export default function Sources({
  items,
  compact = false,
  expanded: expandedControl,
  label,
  expandLabel,
  collapseLabel,
  className,
  ...rest
}: SourcesProps) {
  const strings = useStrings('sources');
  const resolvedLabel = label ?? strings.label;
  const resolvedExpandLabel = expandLabel ?? strings.expand;
  const resolvedCollapseLabel = collapseLabel ?? strings.collapse;
  const listId = useId();
  const [expandedIds, setExpandedIds] = useControl<readonly string[]>(
    expandedControl,
    []
  );
  if (compact) {
    return (
      <nav data-slot='sources' aria-label={resolvedLabel} x-class={[compactNav, className]} {...rest}>
        {items.map((source, index) => {
          const number = index + 1;
          const badgeLabel = compactBadgeLabel(source.title, number);
          return source.url ? (
            <a
              key={source.id}
              data-slot='source-item'
              href={source.url}
              target='_blank'
              rel='noopener noreferrer'
              aria-label={badgeLabel}
              x-class={[compactBadge]}
            >
              [{number}]
            </a>
          ) : (
            <span key={source.id} data-slot='source-item' aria-label={badgeLabel} x-class={[compactBadge]}>
              [{number}]
            </span>
          );
        })}
      </nav>
    );
  }

  const isExpanded = (id: string) => expandedIds.includes(id);
  const toggle = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]
    );
  };

  return (
    <ol data-slot='sources' aria-label={resolvedLabel} x-class={[list, className]} {...rest}>
      {items.map((source, index) => {
        const number = index + 1;
        const snippetId = `${listId}-snippet-${source.id}`;
        const itemExpanded = isExpanded(source.id);
        return (
          <li
            key={source.id}
            data-slot='source-item'
            data-haze-sources-item=''
            data-state={itemExpanded ? 'expanded' : 'collapsed'}
            x-class={[item]}
          >
            <span data-slot='index' x-class={[citationIndexBadge]} aria-hidden='true'>
              [{number}]
            </span>
            {source.url ? (
              <a
                data-slot='link'
                href={source.url}
                target='_blank'
                rel='noopener noreferrer'
                x-class={[citationLink]}
              >
                {source.title}
              </a>
            ) : (
              <span data-slot='title' x-class={[title]}>{source.title}</span>
            )}
            {source.snippet != null && (
              <>
                <button
                  type='button'
                  data-slot='expand-button'
                  aria-expanded={itemExpanded}
                  aria-controls={snippetId}
                  aria-label={itemExpanded ? resolvedCollapseLabel : resolvedExpandLabel}
                  onClick={() => toggle(source.id)}
                  x-class={[quietIconButton, toggleBtn]}
                >
                  <DisclosureChevron
                    size={10}
                    x-class={[itemExpanded && chevronPair.open]}
                  />
                </button>
                <div
                  id={snippetId}
                  data-slot='snippet'
                  x-class={[
                    snippetBase,
                    itemExpanded ? snippetShown : snippetHidden,
                  ]}
                >
                  {source.snippet}
                </div>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export type { SourcesProps, SourceItem };
