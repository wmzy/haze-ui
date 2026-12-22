import type { ReactNode, Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useControl } from 'react-use-control';

type CalloutShellProps = {
  visible?: ControlOrValue<boolean>;
  onClose?: () => void;
  dismissible: boolean;
  role: 'status' | 'alert';
  slotName: 'alert' | 'banner';
  surfaceClassName: (string | undefined)[];
  contentClassName: string;
  closeClassName: (string | undefined)[];
  closeLabel: string;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

export default function CalloutShell({
  visible: visibleControl,
  onClose,
  dismissible,
  role,
  slotName,
  surfaceClassName,
  contentClassName,
  closeClassName,
  closeLabel,
  children,
  ref,
}: CalloutShellProps) {
  const [visible, setVisible] = useControl(visibleControl, true);

  if (!visible) return null;

  const handleClose = () => {
    setVisible(false);
    onClose?.();
  };

  return (
    <div
      ref={ref}
      role={role}
      data-slot={slotName}
      x-class={surfaceClassName}
    >
      <div data-slot='content' x-class={[contentClassName]}>{children}</div>
      {dismissible && (
        <button
          type='button'
          data-slot='close'
          x-class={closeClassName}
          aria-label={closeLabel}
          onClick={handleClose}
        >
          ×
        </button>
      )}
    </div>
  );
}
