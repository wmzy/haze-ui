import type { TreeNodeData } from '../components/Tree/types';


export function flattenTreeData(data: TreeNodeData[]): TreeNodeData[] {
  const result: TreeNodeData[] = [];
  const walk = (nodes: TreeNodeData[]) => {
    for (const node of nodes) {
      result.push(node);
      if (node.children?.length) walk(node.children);
    }
  };
  walk(data);
  return result;
}

export function findNodeByKey(
  data: TreeNodeData[],
  key: string
): TreeNodeData | null {
  for (const node of data) {
    if (node.key === key) return node;
    if (node.children?.length) {
      const found = findNodeByKey(node.children, key);
      if (found) return found;
    }
  }
  return null;
}

export function parentKeysOf(data: TreeNodeData[]): string[] {
  const keys: string[] = [];
  const walk = (nodes: TreeNodeData[]) => {
    for (const node of nodes) {
      if (node.children?.length) {
        keys.push(node.key);
        walk(node.children);
      }
    }
  };
  walk(data);
  return keys;
}

export function descendantKeysOf(node: TreeNodeData): string[] {
  const keys: string[] = [];
  const walk = (nodes: TreeNodeData[]) => {
    for (const child of nodes) {
      keys.push(child.key);
      walk(child.children ?? []);
    }
  };
  walk(node.children ?? []);
  return keys;
}

export function getChildKeys(
  data: TreeNodeData[],
  parentKey: string
): string[] {
  const parent = findNodeByKey(data, parentKey);
  return parent ? descendantKeysOf(parent) : [];
}

export function computeCheckedState(
  data: TreeNodeData[],
  keys: string[]
): { checked: string[]; halfChecked: string[] } {
  const checkedSet = new Set(keys);
  const halfCheckedSet = new Set<string>();
  const toRemove = new Set<string>();

  const walk = (nodes: TreeNodeData[]): { total: number; hit: number } => {
    let total = 0;
    let hit = 0;
    for (const node of nodes) {
      total += 1;
      if (checkedSet.has(node.key)) hit += 1;
      if (node.children?.length) {
        const stats = walk(node.children);
        total += stats.total;
        hit += stats.hit;
        if (stats.hit === 0) {
          toRemove.add(node.key);
        } else if (stats.hit < stats.total) {
          halfCheckedSet.add(node.key);
          toRemove.add(node.key);
        }
      }
    }
    return { total, hit };
  };
  walk(data);

  return {
    checked: keys.filter((key) => !toRemove.has(key)),
    halfChecked: Array.from(halfCheckedSet),
  };
}

export function getParentKey(
  data: TreeNodeData[],
  targetKey: string,
  parentKey?: string
): string | null {
  for (const node of data) {
    if (node.key === targetKey) return parentKey ?? null;
    if (node.children?.length) {
      const found = getParentKey(node.children, targetKey, node.key);
      if (found) return found;
    }
  }
  return null;
}

export function getNodePath(
  data: TreeNodeData[],
  key: string
): TreeNodeData[] {
  for (const node of data) {
    if (node.key === key) return [node];
    if (node.children?.length) {
      const path = getNodePath(node.children, key);
      if (path.length > 0) return [node, ...path];
    }
  }
  return [];
}

export function getAllLeafKeys(data: TreeNodeData[]): string[] {
  const keys: string[] = [];
  const walk = (nodes: TreeNodeData[]) => {
    for (const node of nodes) {
      if (!node.children?.length || node.isLeaf) {
        keys.push(node.key);
      } else {
        walk(node.children);
      }
    }
  };
  walk(data);
  return keys;
}

export function mergeLoadedChildren(
  data: TreeNodeData[],
  loaded: Record<string, TreeNodeData[]>
): TreeNodeData[] {
  if (Object.keys(loaded).length === 0) return data;

  const merge = (nodes: TreeNodeData[]): TreeNodeData[] =>
    nodes.map((node) => {
      if (node.children?.length) {
        return { ...node, children: merge(node.children) };
      }
      const cached = loaded[node.key];
      if (!cached) return node;
      return cached.length
        ? { ...node, children: cached }
        : { ...node, isLeaf: true };
    });

  return merge(data);
}
