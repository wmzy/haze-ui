import type {ComponentPropsWithoutRef, ReactElement, ReactNode} from 'react';
import type {ControlOrValue} from 'react-use-control';
import type {AccordionClassNames} from './AccordionContext';
import type {AccordionItemProps} from './AccordionItem';

import {css} from '@linaria/core';
import {cloneElement, useCallback} from 'react';
import {useControl} from 'react-use-control';

import {useOpenWithChange} from '../../utils/floating';
import {walkChildren} from '../../utils/walk-children';

import {AccordionProvider} from './AccordionContext';
import AccordionItem from './AccordionItem';

type AccordionProps = {
  open?: ControlOrValue<string[]>;
  onOpenChange?: (keys: string[]) => void;
  exclusive?: boolean;
  classNames?: AccordionClassNames;
  className?: string;
  children: ReactNode;
} & ComponentPropsWithoutRef<'div'>;

const base = css`
  width: 100%;
`;

const injectItemIndexes = (
  nodes: ReactNode,
  counter: {index: number}
): ReactNode =>
  walkChildren(
    nodes,
    (node) => {
      if (node.type !== AccordionItem) return;
      const {index} = counter;
      counter.index += 1;
      return cloneElement(node as ReactElement<AccordionItemProps>, {index});
    },
    {flattenFragments: true}
  );

export default function Accordion({
  open: openControl,
  onOpenChange,
  exclusive = false,
  classNames,
  className,
  children,
  ...rest
}: AccordionProps) {
  const [openKeys, setOpenKeys] = useControl(openControl, []);

  const setOpenKeysWithChange = useOpenWithChange(
    openKeys,
    setOpenKeys,
    onOpenChange
  );

  const toggleItem = useCallback(
    (key: string) => {
      const isOpen = openKeys.includes(key);
      const next = exclusive
        ? isOpen
          ? []
          : [key]
        : isOpen
          ? openKeys.filter((k) => k !== key)
          : [...openKeys, key];
      setOpenKeysWithChange(next);
    },
    [openKeys, setOpenKeysWithChange, exclusive]
  );

  return (
    <AccordionProvider value={{openKeys, toggleItem, classNames}}>
      <div
        data-slot='accordion'
        x-class={[base, className, classNames?.accordion]}
        {...rest}
      >
        {injectItemIndexes(children, {index: 0})}
      </div>
    </AccordionProvider>
  );
}

export type {AccordionProps, AccordionClassNames};
