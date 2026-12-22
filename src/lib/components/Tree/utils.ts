import type { TreeNodeData } from './types';

import { findMatchRanges } from '../../utils/text-match';
import { findNodeByKey } from '../../utils/tree-utils';


export type VisibleTreeRow = {
  key: string;
  node: TreeNodeData;
  level: number;
  parentKey: string | null;
  isLast: boolean[];
  disabled: boolean;
};

export function flattenVisibleTree(
  data: TreeNodeData[],
  expandedKeys: string[],
  treeDisabled: boolean
): VisibleTreeRow[] {
  const expanded = new Set(expandedKeys);
  const rows: VisibleTreeRow[] = [];

  const walk = (
    nodes: TreeNodeData[],
    level: number,
    parentKey: string | null,
    parentIsLast: boolean[]
  ) => {
    nodes.forEach((node, index) => {
      const isLastAtLevel = index === nodes.length - 1;
      const isLast = [...parentIsLast, isLastAtLevel];
      rows.push({
        key: node.key,
        node,
        level,
        parentKey,
        isLast,
        disabled: treeDisabled || !!node.disabled,
      });
      if (node.children?.length && expanded.has(node.key)) {
        walk(node.children, level + 1, node.key, isLast);
      }
    });
  };

  walk(data, 0, null, []);
  return rows;
}

function nodeTitleMatches(
  node: TreeNodeData,
  query: string
): boolean {
  return (
    typeof node.title === 'string' &&
    findMatchRanges(node.title, query).length > 0
  );
}

type FilteredTree = {
  tree: TreeNodeData[];
  matchedKeys: string[];
  ancestorKeys: string[];
};

export function filterTreeByQuery(
  data: TreeNodeData[],
  query: string | undefined
): FilteredTree | null {
  if (!query) return null;

  const matchedKeys: string[] = [];
  const ancestorKeys: string[] = [];

  const walk = (nodes: TreeNodeData[]): TreeNodeData[] => {
    const kept: TreeNodeData[] = [];
    for (const node of nodes) {
      const keptChildren = node.children?.length
        ? walk(node.children)
        : [];
      const selfMatch = nodeTitleMatches(node, query);
      if (selfMatch) matchedKeys.push(node.key);
      if (!selfMatch && keptChildren.length === 0) continue;
      if (keptChildren.length > 0) {
        ancestorKeys.push(node.key);
        kept.push({ ...node, children: keptChildren });
      } else {
        kept.push(node);
      }
    }
    return kept;
  };

  return { tree: walk(data), matchedKeys, ancestorKeys };
}

export function pruneLoadedChildren(
  loaded: Record<string, TreeNodeData[]>,
  data: TreeNodeData[]
): Record<string, TreeNodeData[]> {
  const entries = Object.entries(loaded);
  if (entries.length === 0) return loaded;

  const kept: Record<string, TreeNodeData[]> = {};
  let pruned = false;
  for (const [key, children] of entries) {
    const node = findNodeByKey(data, key);
    if (node && !node.children?.length) {
      kept[key] = children;
    } else {
      pruned = true;
    }
  }
  return pruned ? kept : loaded;
}
