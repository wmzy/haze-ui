import { useClipboard } from '../hooks/useClipboard';

import { COPIED_FEEDBACK_MS, CopyFeedbackGlyph } from './copy-glyph';

type CopyIconButtonProps = {
  label: string;
  getValue: () => string;
  className?: string | readonly (string | false | undefined)[];
  copiedClassName?: string;
};

export function CopyIconButton({
  label,
  getValue,
  className,
  copiedClassName,
}: CopyIconButtonProps) {
  const { copied, copy } = useClipboard(COPIED_FEEDBACK_MS);

  return (
    <button
      type='button'
      data-slot='copy-button'
      x-class={[className, copied && copiedClassName]}
      aria-label={label}
      onClick={() => void copy(getValue())}
    >
      <CopyFeedbackGlyph copied={copied} />
    </button>
  );
}

export type { CopyIconButtonProps };
