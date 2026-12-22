import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { VirtualListAlign } from '../VirtualList';

export type TreeNodeData = {
  key: string;
  title: ReactNode;
  children?: TreeNodeData[];
  disabled?: boolean;
  selectable?: boolean;
  disableCheckbox?: boolean;
  icon?: ReactNode;
  isLeaf?: boolean;
  [key: string]: unknown;
};

export type TreeState = {
  expandedKeys: string[];
  selectedKeys: string[];
  checkedKeys: string[];
  halfCheckedKeys: string[];
};

export type TreeVirtualizedConfig = {
  height?: number;
  itemHeight?: number;
  overscan?: number;
};

export type TreeScrollHandle = {
  scrollToKey: (key: string, align?: VirtualListAlign) => void;
};

export type TreeProps = {
  treeData: TreeNodeData[];
  multiple?: boolean;
  checkable?: boolean;
  checkStrictly?: boolean;
  selectable?: boolean;
  disabled?: boolean;
  blockNode?: boolean;
  showLine?: boolean;
  showIcon?: boolean;
  switcherIcon?: ReactNode;
  loadingIcon?: ReactNode;
  titleRender?: (node: TreeNodeData) => ReactNode;
  iconRender?: (node: TreeNodeData) => ReactNode;
  virtualized?: boolean | TreeVirtualizedConfig;
  loadData?: (node: TreeNodeData) => Promise<TreeNodeData[]>;
  searchValue?: string;
  rowWrap?: (row: ReactNode, node: TreeNodeData) => ReactNode;
  keyboardNavigation?: boolean;
  scrollHandleRef?: Ref<TreeScrollHandle>;
  expandedKeys?: ControlOrValue<string[]>;
  selectedKeys?: ControlOrValue<string[]>;
  checkedKeys?: ControlOrValue<string[]>;
  ref?: Ref<HTMLDivElement>;
  className?: string;
  onExpand?: (
    expandedKeys: string[],
    info: { expanded: boolean; node: TreeNodeData }
  ) => void;
  onSelect?: (
    selectedKeys: string[],
    info: {
      selected: boolean;
      selectedNodes: TreeNodeData[];
      node: TreeNodeData;
    }
  ) => void;
  onCheck?: (
    checkedKeys: string[] | { checked: string[]; halfChecked: string[] },
    info: {
      checked: boolean;
      checkedNodes: TreeNodeData[];
      node: TreeNodeData;
      halfCheckedKeys: string[];
    }
  ) => void;
};
