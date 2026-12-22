import type { TagInputProps } from './TagInput';

import SortableTagInputCore from './SortableTagInputCore';
import TagInputShell from './tag-input-shell';

type SortableTagInputProps = TagInputProps;

export default function SortableTagInput(props: SortableTagInputProps) {
  return <TagInputShell {...props} core={SortableTagInputCore} />;
}

export type { SortableTagInputProps };
