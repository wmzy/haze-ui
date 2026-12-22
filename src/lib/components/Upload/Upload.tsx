import type { ControlOrValue } from 'react-use-control';
import type { UploadCoreProps } from './UploadCore';
import type { UploadValueItem } from './types';

import { useControl } from 'react-use-control';

import UploadCore from './UploadCore';

type UploadProps = {
  value?: ControlOrValue<UploadValueItem[]>;
  onChange?: (files: File[]) => void;
} & Omit<UploadCoreProps, 'value' | 'onChange'>;

export default function Upload({
  value: valueControl,
  onChange,
  ...rest
}: UploadProps) {
  const [files, setFiles] = useControl(valueControl, []);

  return (
    <UploadCore
      value={files}
      onChange={(next) => {
        const picked = next.filter((file): file is File => !files.includes(file));
        setFiles(next);
        if (picked.length > 0) onChange?.(picked);
      }}
      {...rest}
    />
  );
}

export type { UploadProps };
