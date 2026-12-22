import type { Dispatch, SetStateAction } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { VirtualListAlign } from '../VirtualList';
import type { TreeNodeData, TreeProps, TreeScrollHandle } from './types';
import type { VisibleTreeRow } from './utils';

import { useCallback, useRef } from 'react';
import { useControl } from 'react-use-control';

import { getNodePath } from '../../utils/tree-utils';

import { flattenVisibleTree } from './utils';

export type UseTreeOptions = {
  treeData: TreeNodeData[];
  expandedKeys?: ControlOrValue<string[]>;
};

export type TreeScrollToOptions = {
  autoExpand?: boolean;
  align?: VirtualListAlign;
};

export type UseTreeResult = {
  treeProps: Pick<TreeProps, 'treeData' | 'expandedKeys' | 'scrollHandleRef'>;
  expandedKeys: string[];
  setExpandedKeys: Dispatch<SetStateAction<string[]>>;
  getPath: (key: string) => TreeNodeData[];
  flattenVisible: () => VisibleTreeRow[];
  scrollTo: (key: string, options?: TreeScrollToOptions) => void;
};

export function useTree(options: UseTreeOptions): UseTreeResult {
  const { treeData, expandedKeys: expandedKeysInput } = options;

  const [expandedKeys, setExpandedKeys, expandedControl] = useControl(
    expandedKeysInput,
    []
  );
  const scrollHandleRef = useRef<TreeScrollHandle>(null);

  const getPath = useCallback(
    (key: string) => getNodePath(treeData, key),
    [treeData]
  );

  const flattenVisible = useCallback(
    () => flattenVisibleTree(treeData, expandedKeys, false),
    [treeData, expandedKeys]
  );

  const scrollTo = useCallback(
    (key: string, scrollOptions?: TreeScrollToOptions) => {
      const { autoExpand = false, align = 'auto' } = scrollOptions ?? {};
      if (autoExpand) {
        const ancestors = getNodePath(treeData, key)
          .slice(0, -1)
          .map((node) => node.key);
        if (ancestors.length > 0) {
          setExpandedKeys((prev) => {
            const missing = ancestors.filter((k) => !prev.includes(k));
            return missing.length === 0 ? prev : [...prev, ...missing];
          });
        }
      }
      scrollHandleRef.current?.scrollToKey(key, align);
    },
    [treeData, setExpandedKeys]
  );

  return {
    treeProps: { treeData, expandedKeys: expandedControl, scrollHandleRef },
    expandedKeys,
    setExpandedKeys,
    getPath,
    flattenVisible,
    scrollTo,
  };
}
