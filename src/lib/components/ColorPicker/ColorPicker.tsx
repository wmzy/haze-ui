import type { Ref } from 'react';
import type { ControlOrValue } from 'react-use-control';

import type { ColorFormat } from './color-math';
import type { ColorPickerPreset } from './gradient';

import { css } from '@linaria/core';
import { useCallback, useId, useRef, useState } from 'react';
import { useControl } from 'react-use-control';

import { useStrings } from '../LocaleProvider';

import { classnames } from '../../utils/classnames';
import { focusRingVisible } from '../../utils/focus-ring';
import { FloatingPanel, useFloating } from '../../utils/floating';
import { NativeHiddenFields } from '../../utils/native-form';
import { panelSurface } from '../../utils/panel-skin';
import { useMergedRefs } from '../../utils/refs';
import { useFocusWhenShown } from '../../utils/use-focus-when-shown';

import ColorPickerPanel from './ColorPickerPanel';
import { cssColor, formatColor, parseColor, rgbHexKey } from './color-math';
import { parseGradient, serializeGradient } from './gradient';

import {
  checkerboard,
  panelDeltas,
  swatchFill,
  trigger,
} from './color-picker-styles';

type ColorPickerProps = {
  value?: ControlOrValue<string>;
  onChange?: (color: string) => void;
  open?: ControlOrValue<boolean>;
  inline?: boolean;
  format?: ColorFormat;
  allowAlpha?: boolean;
  presets?: ColorPickerPreset[];
  recent?: boolean;
  gradient?: boolean;
  className?: string;
  name?: string;
  'aria-label'?: string;
  ref?: Ref<HTMLButtonElement | HTMLDivElement>;
};

const RECENT_LIMIT = 10;

const container = css`
  position: relative;
  display: inline-flex;
`;

export default function ColorPicker({
  value: valueControl,
  onChange,
  open: openControl,
  inline = false,
  format = 'hex',
  allowAlpha = false,
  presets,
  recent = false,
  gradient = false,
  className,
  name,
  'aria-label': ariaLabel,
  ref,
}: ColorPickerProps) {
  const strings = useStrings('colorPicker');
  const [value, setValue] = useControl(valueControl, '#000000');
  const [open, setOpen] = useControl(openControl, false);

  const label = ariaLabel ?? strings.pickColor;
  const display = parseColor(value)?.rgb ?? {r: 0, g: 0, b: 0};

  const gradientValue = parseGradient(value);
  const gradientCss = gradientValue ? serializeGradient(gradientValue) : null;

  const nativeValue = gradientCss ?? formatColor(display, format, allowAlpha);

  const handleChange = useCallback(
    (next: string) => {
      setValue(next);
      onChange?.(next);
    },
    [setValue, onChange]
  );

  const [recentColors, setRecentColors] = useState<string[]>([]);
  const handleCommit = useCallback(
    (color: string) => {
      if (!recent) return;
      const parsed = parseColor(color);
      if (!parsed) return;
      const key = rgbHexKey(parsed.rgb);
      setRecentColors((prev) => [
        color,
        ...prev.filter((c) => {
          const p = parseColor(c);
          return p === null || rgbHexKey(p.rgb) !== key;
        }),
      ].slice(0, RECENT_LIMIT));
    },
    [recent]
  );

  const panel = (
    <ColorPickerPanel
      value={value}
      onChange={handleChange}
      onCommit={handleCommit}
      format={format}
      allowAlpha={allowAlpha}
      presets={presets}
      gradient={gradient}
      recentColors={recent ? recentColors : undefined}
    />
  );

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const setTriggerRef = useMergedRefs(
    triggerRef,
    ref as Ref<HTMLButtonElement> | undefined
  );
  const id = useId();
  const floating = useFloating({
    open,
    setOpen,
    triggerRef,
    panelRef,
    animated: true,
  });

  useFocusWhenShown(floating.shown, () =>
    panelRef.current?.querySelector<HTMLElement>("[role='slider']")
  );

  if (inline) {
    return (
      <div ref={ref as Ref<HTMLDivElement> | undefined} data-slot='color-picker' x-class={[panelSurface, panelDeltas, className]}>
        {panel}
        <NativeHiddenFields name={name} values={[nativeValue]} />
      </div>
    );
  }

  return (
    <span data-slot='color-picker' x-class={[container]}>
      <button
        ref={setTriggerRef}
        type='button'
        data-slot='trigger'
        x-class={[trigger, checkerboard, focusRingVisible]}
        style={floating.triggerStyle}
        aria-label={label}
        aria-haspopup='dialog'
        aria-expanded={open}
        aria-controls={id}
        onPointerDown={floating.onTriggerPointerDown}
        onClick={floating.onTriggerClick}
      >
        <span data-slot='swatch' x-class={[swatchFill]} style={{background: gradientCss ?? cssColor(display)}} />
      </button>
      <FloatingPanel
        ref={panelRef}
        behavior={floating}
        placement='bottom'
        id={id}
        role='dialog'
        aria-label={label}
        visualClass={panelSurface}
        className={classnames(panelDeltas, className)}
      >
        {panel}
      </FloatingPanel>
      <NativeHiddenFields name={name} values={[nativeValue]} />
    </span>
  );
}

export type { ColorPickerProps };
