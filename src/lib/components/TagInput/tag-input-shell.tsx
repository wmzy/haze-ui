import type { ComponentType } from 'react';

import type { TagInputProps } from './TagInput';
import type { TagInputCoreProps } from './TagInputCore';

import { useControl } from 'react-use-control';

import { NativeHiddenFields } from '../../utils/native-form';

type CoreComponent = ComponentType<
  Omit<TagInputCoreProps, 'renderTag' | 'wrapTagList'>
>;

export default function TagInputShell({
  core: Core,
  value: valueControl,
  onChange,
  placeholder,
  maxTags,
  disabled,
  className,
  name,
  id,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedby,
  ref,
}: TagInputProps & { core: CoreComponent }) {
  const [tags, setTags] = useControl(valueControl, []);

  return (
    <>
      <Core
        ref={ref}
        value={tags}
        onChange={(next) => {
          setTags(next);
          onChange?.(next);
        }}
        placeholder={placeholder}
        maxTags={maxTags}
        disabled={disabled}
        className={className}
        id={id}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
      />
      <NativeHiddenFields name={name} values={tags} />
    </>
  );
}
