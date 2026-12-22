import type { KeyboardEvent } from 'react';

type TagRemoveButtonProps = {
  removeLabel: string;
  onRemove: () => void;
  disabled?: boolean;
  className?: string | readonly (string | false | undefined)[];
};

export default function TagRemoveButton({
  removeLabel,
  onRemove,
  disabled,
  className,
}: TagRemoveButtonProps) {
  return (
    <button
      data-slot="remove-button"
      x-class={[className]}
      type="button"
      onClick={onRemove}
      onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => {
        if (e.key === 'Backspace') {
          e.preventDefault();
          onRemove();
        }
      }}
      aria-label={removeLabel}
      disabled={disabled}
    >
      ×
    </button>
  );
}

export type { TagRemoveButtonProps };
