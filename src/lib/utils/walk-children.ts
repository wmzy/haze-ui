import type { ReactElement, ReactNode } from 'react';

import { Children, Fragment, cloneElement, isValidElement } from 'react';


type WalkChildrenOptions = {
  flattenFragments?: boolean;
};

export function walkChildren(
  nodes: ReactNode,
  visit: (element: ReactElement, index: number) => ReactNode | undefined,
  { flattenFragments = false }: WalkChildrenOptions = {}
): ReactNode {
  const walk = (current: ReactNode): ReactNode =>
    Children.map(current, (node, index) => {
      if (!isValidElement(node)) return node;
      if (flattenFragments && node.type === Fragment) {
        return cloneElement(
          node,
          undefined,
          walk((node.props as { children?: ReactNode }).children)
        );
      }
      const replaced = visit(node, index);
      return replaced === undefined ? node : replaced;
    });
  return walk(nodes);
}
