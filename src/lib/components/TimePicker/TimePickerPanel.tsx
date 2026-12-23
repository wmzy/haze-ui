import type { ComponentPropsWithoutRef, KeyboardEvent, Ref, RefObject } from 'react';

import type { TimeParts, TimePickerFormat } from '../../utils/time-math';

import { useCallback, useEffect, useId, useMemo, useRef } from 'react';

import { FloatingPanel, useFloating, useOpenAdaptor } from '../../utils/floating';
import { PickerInputTrigger } from '../../utils/picker-trigger';
import { useMergedRefs } from '../../utils/refs';
import { useFocusWhenShown } from '../../utils/use-focus-when-shown';

import { useStrings } from '../LocaleProvider';

import {
  formatTimeValue,
  from12Hour,
  hour12Values,
  pad2,
  parseTimeValue,
  stepValue,
  stepValues,
  to12Hour,
} from '../../utils/time-math';

import {
  columnList,
  columnOption,
  columnOptionDisabled,
  columnOptionSelected,
  columnWrap,
  columns,
  footer,
  nowButton,
  panel,
  trigger,
  wrapper,
} from './time-picker-styles';

type ColumnKind = 'hour' | 'minute' | 'second' | 'period';

type ColumnItem = {
  key: string;
  label: string;
  selected: boolean;
  disabled: boolean;
  choose: () => void;
};

type TimePredicate = (parts: TimeParts) => boolean;

type TimePickerPanelProps = {
  value: string;
  onChange: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  format: TimePickerFormat;
  hourStep: number;
  minuteStep: number;
  secondStep: number;
  use12Hours: boolean;
  disabledTime?: TimePredicate;
  placeholder?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & Omit<
  ComponentPropsWithoutRef<'input'>,
  'value' | 'onChange' | 'type' | 'placeholder' | 'defaultValue'
>;

export default function TimePickerPanel({
  value,
  onChange,
  open,
  onOpenChange,
  format,
  hourStep,
  minuteStep,
  secondStep,
  use12Hours,
  disabledTime,
  placeholder,
  className,
  onKeyDown: consumerKeyDown,
  ref,
  ...rest
}: TimePickerPanelProps) {
  const strings = useStrings('timePicker');
  const inputRef = useRef<HTMLInputElement>(null);
  const setInputRef = useMergedRefs(inputRef, ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const hourColumnRef = useRef<HTMLDivElement>(null);
  const minuteColumnRef = useRef<HTMLDivElement>(null);
  const secondColumnRef = useRef<HTMLDivElement>(null);
  const periodColumnRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const setOpen = useOpenAdaptor(open, onOpenChange);

  const floating = useFloating({
    open,
    setOpen,
    triggerRef: inputRef,
    panelRef,
    animated: true,
  });

  const withSeconds = format === 'HH:mm:ss';
  const parsed = useMemo(() => parseTimeValue(value), [value]);
  const parts = useMemo<TimeParts>(
    () => parsed ?? { hour: 0, minute: 0, second: 0 },
    [parsed]
  );
  const triggerClick = floating.onTriggerClick;
  const hasValue = parsed !== null;
  const isPM = parts.hour >= 12;

  const isTimeDisabled = useCallback<TimePredicate>(
    (candidate) => disabledTime?.(candidate) ?? false,
    [disabledTime]
  );

  const commitParts = useCallback(
    (next: TimeParts) => {
      onChange(formatTimeValue(next, format));
    },
    [onChange, format]
  );

  const stepHour = useCallback(
    (step: number) =>
      stepValue(parts.hour, step, 23, (hour) =>
        !isTimeDisabled({ ...parts, hour })
      ),
    [parts, isTimeDisabled]
  );
  const stepMinute = useCallback(
    (step: number) =>
      stepValue(
        parts.minute,
        step,
        59,
        (minute) => !isTimeDisabled({ ...parts, minute })
      ),
    [parts, isTimeDisabled]
  );
  const stepSecond = useCallback(
    (step: number) =>
      stepValue(
        parts.second,
        step,
        59,
        (second) => !isTimeDisabled({ ...parts, second })
      ),
    [parts, isTimeDisabled]
  );

  const chooseNow = useCallback(() => {
    const now = new Date();
    onChange(
      formatTimeValue(
        {
          hour: now.getHours(),
          minute: now.getMinutes(),
          second: now.getSeconds(),
        },
        format
      )
    );
    onOpenChange(false);
  }, [onChange, onOpenChange, format]);

  const commitHourStep = useCallback(
    (down: boolean) => {
      const next = stepHour(down ? hourStep : -hourStep);
      if (next !== null) commitParts({ ...parts, hour: next });
    },
    [stepHour, hourStep, commitParts, parts]
  );

  const handleTriggerKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (!e.currentTarget.disabled) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          commitHourStep(e.key === 'ArrowDown');
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerClick();
        }
      }
      consumerKeyDown?.(e);
    },
    [commitHourStep, triggerClick, consumerKeyDown]
  );

  const handleColumnKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>, kind: ColumnKind) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const down = e.key === 'ArrowDown';
      if (kind === 'hour') {
        commitHourStep(down);
      } else if (kind === 'minute') {
        const next = stepMinute(down ? minuteStep : -minuteStep);
        if (next !== null) commitParts({ ...parts, minute: next });
      } else if (kind === 'second') {
        const next = stepSecond(down ? secondStep : -secondStep);
        if (next !== null) commitParts({ ...parts, second: next });
      } else {
        const next = from12Hour(to12Hour(parts.hour), !isPM);
        if (!isTimeDisabled({ ...parts, hour: next })) {
          commitParts({ ...parts, hour: next });
        }
      }
    },
    [
      commitHourStep,
      stepMinute,
      stepSecond,
      minuteStep,
      secondStep,
      commitParts,
      parts,
      isPM,
      isTimeDisabled,
    ]
  );

  useFocusWhenShown(open && floating.shown, () => hourColumnRef.current);

  useEffect(() => {
    if (!floating.shown) return;
    for (const list of panelRef.current?.querySelectorAll<HTMLElement>(
      '[role="listbox"]'
    ) ?? []) {
      const selected = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (selected) {
        list.scrollTop = Math.max(
          0,
          selected.offsetTop - (list.clientHeight - selected.offsetHeight) / 2
        );
      }
    }
  }, [
    floating.shown,
    value,
    format,
    use12Hours,
    hourStep,
    minuteStep,
    secondStep,
  ]);

  const renderColumn = (
    kind: ColumnKind,
    label: string,
    listRef: RefObject<HTMLDivElement | null>,
    items: ColumnItem[]
  ) => (
    <div data-slot='column' x-class={[columnWrap]} key={kind}>
      <div
        ref={listRef}
        data-slot='list'
        role="listbox"
        tabIndex={0}
        aria-label={label}
        x-class={[columnList]}
        onKeyDown={(e) => handleColumnKeyDown(e, kind)}
      >
        {items.map((item) => (
          <div
            key={item.key}
            data-slot='option'
            role="option"
            aria-selected={item.selected}
            aria-disabled={item.disabled || undefined}
            x-class={[
              columnOption,
              item.selected && columnOptionSelected,
              item.disabled && columnOptionDisabled,
            ]}
            onClick={() => {
              if (!item.disabled) item.choose();
            }}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );

  const hourItems = (
    use12Hours ? hour12Values(hourStep) : stepValues(23, hourStep)
  ).map((columnValue) => {
    const hour = use12Hours ? from12Hour(columnValue, isPM) : columnValue;
    const selected =
      hasValue &&
      (use12Hours
        ? to12Hour(parts.hour) === columnValue
        : parts.hour === columnValue);
    return {
      key: `h${columnValue}`,
      label: use12Hours ? String(columnValue) : pad2(columnValue),
      selected,
      disabled: isTimeDisabled({ ...parts, hour }),
      choose: () => commitParts({ ...parts, hour }),
    };
  });

  const minuteItems = stepValues(59, minuteStep).map((minute) => ({
    key: `m${minute}`,
    label: pad2(minute),
    selected: hasValue && parts.minute === minute,
    disabled: isTimeDisabled({ ...parts, minute }),
    choose: () => commitParts({ ...parts, minute }),
  }));

  const secondItems = stepValues(59, secondStep).map((second) => ({
    key: `s${second}`,
    label: pad2(second),
    selected: hasValue && parts.second === second,
    disabled: isTimeDisabled({ ...parts, second }),
    choose: () => commitParts({ ...parts, second }),
  }));

  const periodItems = [false, true].map((pm) => {
    const hour = from12Hour(to12Hour(parts.hour), pm);
    return {
      key: pm ? 'pm' : 'am',
      label: pm ? strings.pm : strings.am,
      selected: hasValue && isPM === pm,
      disabled: isTimeDisabled({ ...parts, hour }),
      choose: () => commitParts({ ...parts, hour }),
    };
  });

  return (
    <div x-class={[wrapper, className]}>
      <PickerInputTrigger
        ref={setInputRef}
        behavior={floating}
        open={open}
        controlsId={panelId}
        className={trigger}
        value={value}
        placeholder={placeholder}
        onKeyDown={handleTriggerKeyDown}
        {...rest}
      />
      <FloatingPanel
        ref={panelRef}
        behavior={floating}
        placement="bottom"
        visualClass={panel}
        id={panelId}
        onKeyDown={(e) => {
          if (e.key === 'Escape') inputRef.current?.focus();
        }}
      >
        <div data-slot='columns' x-class={[columns]}>
          {renderColumn('hour', strings.hour, hourColumnRef, hourItems)}
          {renderColumn('minute', strings.minute, minuteColumnRef, minuteItems)}
          {withSeconds && (
            // eslint-disable-next-line react-hooks/refs -- grid refs are only attached to rendered column buttons; renderColumn never reads .current during render.
            renderColumn('second', strings.second, secondColumnRef, secondItems)
          )}
          {use12Hours && (
            // eslint-disable-next-line react-hooks/refs -- grid refs are only attached to rendered column buttons; renderColumn never reads .current during render.
            renderColumn('period', strings.period, periodColumnRef, periodItems)
          )}
        </div>
        <div data-slot='footer' x-class={[footer]}>
          <button data-slot='now-button' type="button" x-class={[nowButton]} onClick={chooseNow}>
            {strings.now}
          </button>
        </div>
      </FloatingPanel>
    </div>
  );
}
