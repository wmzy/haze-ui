import type { TreeNodeData } from './types';


export type SortableTreeMoveInfo = {
  key: string;
  parentKey: string | null;
  index: number;
};

type NodeLocation = {
  node: TreeNodeData;
  parentKey: string | null;
  index: number;
};

function locateNode(
  nodes: TreeNodeData[],
  key: string,
  parentKey: string | null
): NodeLocation | null {
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index]!;
    if (node.key === key) return { node, parentKey, index };
    if (node.children?.length) {
      const found = locateNode(node.children, key, node.key);
      if (found) return found;
    }
  }
  return null;
}

export function subtreeKeys(node: TreeNodeData): Set<string> {
  const keys = new Set<string>([node.key]);
  const walk = (nodes: TreeNodeData[]) => {
    for (const child of nodes) {
      keys.add(child.key);
      if (child.children?.length) walk(child.children);
    }
  };
  if (node.children?.length) walk(node.children);
  return keys;
}

export function resolveTreeMove(
  data: TreeNodeData[],
  dragKey: string,
  overKey: string
): SortableTreeMoveInfo | null {
  if (dragKey === overKey) return null;
  const dragLoc = locateNode(data, dragKey, null);
  const overLoc = locateNode(data, overKey, null);
  if (!dragLoc || !overLoc) return null;
  if (subtreeKeys(dragLoc.node).has(overKey)) return null;

  let index = overLoc.index + 1;
  const sameParent = overLoc.parentKey === dragLoc.parentKey;
  if (sameParent && dragLoc.index < index) index -= 1;
  if (sameParent && index === dragLoc.index) return null;
  return { key: dragKey, parentKey: overLoc.parentKey, index };
}

function detachNode(
  nodes: TreeNodeData[],
  key: string
): { list: TreeNodeData[]; node: TreeNodeData | null } {
  let node: TreeNodeData | null = null;
  const list: TreeNodeData[] = [];
  for (const candidate of nodes) {
    if (candidate.key === key) {
      node = candidate;
      continue;
    }
    if (!node && candidate.children?.length) {
      const nested = detachNode(candidate.children, key);
      if (nested.node) {
        node = nested.node;
        list.push({ ...candidate, children: nested.list });
        continue;
      }
    }
    list.push(candidate);
  }
  return { list, node };
}

function containsKey(nodes: TreeNodeData[], key: string): boolean {
  return nodes.some(
    (node) =>
      node.key === key ||
      (!!node.children?.length && containsKey(node.children, key))
  );
}

function insertNode(
  nodes: TreeNodeData[],
  parentKey: string | null,
  index: number,
  node: TreeNodeData
): TreeNodeData[] {
  if (parentKey === null) {
    const list = [...nodes];
    list.splice(Math.min(Math.max(index, 0), list.length), 0, node);
    return list;
  }
  return nodes.map((candidate) => {
    if (candidate.key === parentKey) {
      const children = [...(candidate.children ?? [])];
      children.splice(
        Math.min(Math.max(index, 0), children.length),
        0,
        node
      );
      return { ...candidate, children };
    }
    if (candidate.children?.length) {
      return {
        ...candidate,
        children: insertNode(candidate.children, parentKey, index, node),
      };
    }
    return candidate;
  });
}

export function applyTreeMove(
  data: TreeNodeData[],
  info: SortableTreeMoveInfo
): TreeNodeData[] {
  const { list, node } = detachNode(data, info.key);
  if (!node) return data;
  const parentKnown =
    info.parentKey === null || containsKey(list, info.parentKey);
  return insertNode(
    list,
    parentKnown ? info.parentKey : null,
    parentKnown ? info.index : list.length,
    node
  );
}
