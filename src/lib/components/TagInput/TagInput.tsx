import type { ControlOrValue } from 'react-use-control';

import type { FieldBridgeProps } from './TagInputCore';

import TagInputCore from './TagInputCore';
import TagInputShell from './tag-input-shell';

type TagInputProps = {
  value?: ControlOrValue<string[]>;
  onChange?: (value: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  className?: string;
  name?: string;
} & FieldBridgeProps;

export default function TagInput(props: TagInputProps) {
  return <TagInputShell {...props} core={TagInputCore} />;
}

export type { TagInputProps };
