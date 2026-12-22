import type { ReactNode } from 'react';

import { createContext } from 'react';

import { mergeClassNames, useConfigDefaults } from '../ConfigProvider/useConfigDefaults';

import { group } from './tag-group-styles';

const TagGroupItemClassNamesContext = createContext<TagGroupClassNames | undefined>(undefined);

type TagGroupClassNames = {
  root?: string;
  item?: string;
  removeButton?: string;
};

type TagGroupProps = {
  children: ReactNode;
  className?: string;
  classNames?: TagGroupClassNames;
};

export default function TagGroup({ children, className, classNames }: TagGroupProps) {
  const config = useConfigDefaults('TagGroup');
  const resolvedClassNames = mergeClassNames(config, classNames);
  return (
    <TagGroupItemClassNamesContext.Provider value={resolvedClassNames}>
      <div data-slot="tag-group" x-class={[group, className, resolvedClassNames?.root]} role="group">
        {children}
      </div>
    </TagGroupItemClassNamesContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- classNames context 必须与 TagGroup/TagGroupItem 同文件存在（跟 ToastContainer / floating.tsx 同一条 suppression）
export { TagGroupItemClassNamesContext };

export type { TagGroupClassNames, TagGroupProps };
