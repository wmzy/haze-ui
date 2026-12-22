import type { ReactNode } from 'react';

import { css } from '@linaria/core';
import { useState } from 'react';
import { useControl } from 'react-use-control';

import { classnames } from '../../utils/classnames';
import { focusRingVisible } from '../../utils/focus-ring';

import { Button } from '../Button';
import { CheckboxCore } from '../Checkbox';
import { Popover } from '../Popover';
import { VisuallyHidden } from '../VisuallyHidden';

type ColumnFilterOption = { text: ReactNode; value: unknown };

const filterTrigger = css`
  display: inline-flex;
  align-items: center;
  margin-inline-start: var(--haze-space-1);
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: inherit;
  cursor: pointer;

  &:hover [data-slot='icon'],
  &:focus-visible [data-slot='icon'] {
    color: var(--haze-color-primary);
  }

  &:focus-visible {
    border-radius: var(--haze-radius-sm);
  }
`;

const filterIcon = css`
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-muted);
`;

const filterIconActive = css`
  color: var(--haze-color-primary);
`;

const filterMenu = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-2);
`;

const filterOptions = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
`;

const filterActions = css`
  display: flex;
  justify-content: flex-end;
  gap: var(--haze-space-2);
`;

function ColumnFilterMenu({
  label,
  options,
  selected,
  onApply,
}: {
  label: string;
  options: ColumnFilterOption[];
  selected: unknown[];
  onApply: (values: unknown[]) => void;
}) {
  const [draft, setDraft] = useState<unknown[]>(selected);
  const [prevSelected, setPrevSelected] = useState(selected);
  if (selected !== prevSelected) {
    setPrevSelected(selected);
    setDraft(selected);
  }

  return (
    <div data-slot='column-filter-menu' x-class={[filterMenu]}>
      <div
        role='group'
        aria-label={`${label} filters`}
        data-slot='filter-options'
        x-class={[filterOptions]}
      >
        {options.map((option) => (
          <CheckboxCore
            key={String(option.value)}
            checked={draft.includes(option.value)}
            onChange={() =>
              setDraft((prev) =>
                prev.includes(option.value)
                  ? prev.filter((value) => value !== option.value)
                  : [...prev, option.value]
              )
            }
            label={option.text}
          />
        ))}
      </div>
      <div data-slot='filter-actions' x-class={[filterActions]}>
        <Button
          size='sm'
          variant='ghost'
          onClick={() => {
            onApply([]);
          }}
        >
          Reset
        </Button>
        <Button
          size='sm'
          onClick={() => {
            onApply(draft);
          }}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}

function ColumnFilterTrigger({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: ColumnFilterOption[];
  selected: unknown[];
  onChange: (values: unknown[]) => void;
}) {
  const [, setOpen, openCtrl] = useControl(undefined, false);
  const active = selected.length > 0;

  return (
    <Popover
      open={openCtrl}
      classNames={{ trigger: classnames(filterTrigger, focusRingVisible) }}
      content={
        <ColumnFilterMenu
          label={label}
          options={options}
          selected={selected}
          onApply={(values) => {
            onChange(values);
            setOpen(false);
          }}
        />
      }
    >
      <span
        data-slot='icon'
        data-active={active ? 'true' : undefined}
        x-class={[filterIcon, active && filterIconActive]}
        aria-hidden='true'
      >
        {active ? '▼' : '▽'}
      </span>
      <VisuallyHidden>Filter {label}</VisuallyHidden>
    </Popover>
  );
}

export default ColumnFilterTrigger;
export type { ColumnFilterOption };
