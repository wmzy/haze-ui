import type { ComponentPropsWithoutRef, Ref } from 'react';

import { css } from '@linaria/core';

import { Button } from '../Button';
import { Skeleton } from '../Skeleton';

type FollowUpSuggestionsProps = {
  suggestions: string[];
  onSelect?: (value: string) => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onSelect'>;

const list = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--haze-space-2);
`;

const item = css`
  display: flex;
`;

const SKELETON_WIDTHS = [
  'calc(var(--haze-text-sm) * 6)',
  'calc(var(--haze-text-sm) * 9)',
  'calc(var(--haze-text-sm) * 12)',
] as const;

const SKELETON_HEIGHT = 'calc(var(--haze-text-sm) * var(--haze-leading-tight) + var(--haze-space-2))';

const DEFAULT_SKELETON_COUNT = 3;

export default function FollowUpSuggestions({
  suggestions,
  onSelect,
  disabled = false,
  loading = false,
  className,
  ref,
  ...rest
}: FollowUpSuggestionsProps) {
  return (
    <div
      ref={ref}
      data-slot='follow-up-suggestions'
      role='list'
      x-class={[list, className]}
      {...rest}
    >
      {loading
        ? Array.from(
            { length: suggestions.length > 0 ? suggestions.length : DEFAULT_SKELETON_COUNT },
            (_, index) => (
              <div key={index} data-slot='follow-up-suggestion-skeleton' aria-hidden='true' x-class={[item]}>
                <Skeleton
                  variant='rectangular'
                  width={SKELETON_WIDTHS[index % SKELETON_WIDTHS.length]}
                  height={SKELETON_HEIGHT}
                />
              </div>
            ),
          )
        : suggestions.map((suggestion, index) => (
            <div
              key={`${suggestion}-${index}`}
              data-slot='follow-up-suggestion'
              role='listitem'
              x-class={[item]}
            >
              <Button
                variant='outline'
                size='sm'
                disabled={disabled}
                onClick={() => onSelect?.(suggestion)}
              >
                {suggestion}
              </Button>
            </div>
          ))}
    </div>
  );
}

export type { FollowUpSuggestionsProps };
