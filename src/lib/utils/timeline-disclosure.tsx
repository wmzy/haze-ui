import type { ReactNode } from 'react';
import type { ControlOrValue } from 'react-use-control';

import { useId } from 'react';
import { useControl } from 'react-use-control';

import { DisclosureChevron } from './disclosure-chevron';
import { useOpenWithChange } from './floating';
import { chevronPair, headerButton, panelBase } from './timeline-skin';

type TimelineDisclosureProps = {
  indicator: ReactNode;
  body: ReactNode;
  hasPanel: boolean;
  collapsible?: boolean;
  open?: ControlOrValue<boolean>;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
};

export function TimelineDisclosure({
  indicator,
  body,
  hasPanel,
  collapsible = true,
  open: openControl,
  onOpenChange,
  children,
}: TimelineDisclosureProps) {
  const [open, setOpen] = useControl(openControl, false);
  const handleSetOpen = useOpenWithChange(open, setOpen, onOpenChange);
  const panelId = useId();
  const expandable = collapsible && hasPanel;

  const toggleOpen = () => handleSetOpen(!open);

  return (
    <>
      {expandable ? (
        <button
          type='button'
          data-slot='header'
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggleOpen}
          x-class={[headerButton]}
        >
          {indicator}
          {body}
          <span
            data-slot='icon'
            aria-hidden='true'
            x-class={[chevronPair.closed, open && chevronPair.open]}
          >
            <DisclosureChevron size={12} />
          </span>
        </button>
      ) : (
        <>
          {indicator}
          {body}
        </>
      )}
      {hasPanel && (
        <div
          data-slot='panel'
          id={expandable ? panelId : undefined}
          hidden={expandable && !open}
          x-class={[panelBase]}
        >
          {children}
        </div>
      )}
    </>
  );
}
