import type { ComponentPropsWithoutRef, Key, ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import { useControl } from 'react-use-control';

import { warnItemsChildrenConflict } from '../../utils/warn-items-children';

import {
  labelStruck,
  timelineDescription,
  timelineLabel,
} from '../../utils/timeline-skin';

import { CheckboxCore } from '../Checkbox';

type TaskListProps = {
  children?: ReactNode;
  items?: TaskData[];
  className?: string;
} & Omit<ComponentPropsWithoutRef<'ul'>, 'children'>;

type TaskListItemProps = {
  checked?: ControlOrValue<boolean>;
  onCheckedChange?: (checked: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  indicator?: ReactNode;
  actions?: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'li'>, 'children' | 'title'>;

type TaskData = {
  key: Key;
  checked?: ControlOrValue<boolean>;
  onCheckedChange?: (checked: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  indicator?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

const list = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-1);
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--haze-font-sans);
`;

const item = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-2);
  padding-block: var(--haze-space-1);
`;

const row = css`
  display: flex;
  align-items: flex-start;
  gap: var(--haze-space-3);
  flex: 1;
  min-width: 0;
`;

const rowLabel = css`
  cursor: pointer;
  user-select: none;

  & > input {
    margin: 0;
    margin-block-start: -0.125rem;
  }
`;

const indicatorSlot = css`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--haze-space-6);
  height: var(--haze-space-6);
  margin-block-start: -0.125rem;
`;

const body = css`
  flex: 1;
  min-width: 0;
`;


const actionsStyle = css`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: var(--haze-space-1);
`;

function TaskListItem({
  checked: checkedControl,
  onCheckedChange,
  title,
  description,
  indicator,
  actions,
  className,
  ...rest
}: TaskListItemProps) {
  const [checked, setChecked] = useControl(checkedControl, false);

  const handleChecked = (next: boolean) => {
    setChecked(next);
    onCheckedChange?.(next);
  };

  const bodyNode = (
    <div data-slot='task-body' x-class={[body]}>
      <div data-slot='task-title' x-class={[timelineLabel, checked && labelStruck]}>
        {title}
      </div>
      {description && (
        <div data-slot='task-description' x-class={[timelineDescription]}>
          {description}
        </div>
      )}
    </div>
  );

  return (
    <li
      data-slot='task-item'
      data-checked={checked}
      x-class={[item, className]}
      {...rest}
    >
      {indicator ? (
        <div data-slot='task-row' x-class={[row]}>
          <span data-slot='task-indicator' x-class={[indicatorSlot]}>
            {indicator}
          </span>
          {bodyNode}
        </div>
      ) : (
        <label data-slot='task-row' x-class={[row, rowLabel]}>
          <CheckboxCore checked={checked} onChange={handleChecked} />
          {bodyNode}
        </label>
      )}
      {actions && (
        <div data-slot='task-actions' x-class={[actionsStyle]}>
          {actions}
        </div>
      )}
    </li>
  );
}

function TaskList({ items, children, className, ...rest }: TaskListProps) {
  const useItems = items !== undefined;
  if (useItems && children != null) {
    warnItemsChildrenConflict('TaskList');
  }

  return (
    <ul data-slot='task-list' x-class={[list, className]} {...rest}>
      {useItems
        ? items.map(({ key, ...task }) => <TaskListItem key={key} {...task} />)
        : children}
    </ul>
  );
}

export default TaskList;
export { TaskListItem };
export type { TaskListProps, TaskListItemProps, TaskData };
