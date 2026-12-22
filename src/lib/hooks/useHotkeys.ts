import type { RefObject } from 'react';

import { useEffect, useRef } from 'react';

export type HotkeyHandler = (event: KeyboardEvent) => void;

type UseHotkeysOptions = {
  enabled?: boolean;
  target?: RefObject<HTMLElement | null> | Window;
  eventName?: 'keydown' | 'keyup';
  allowInInput?: boolean;
  sequenceTimeout?: number;
};

type ModifierName = 'ctrl' | 'shift' | 'alt' | 'meta';

type ParsedHotkey = {
  modifiers: Set<ModifierName>;
  key: string;
};

type SequenceState = {
  progress: Map<string, number>;
  timer: ReturnType<typeof setTimeout> | null;
};

const MODIFIER_ALIASES: Readonly<Record<string, ModifierName | 'mod'>> = {
  mod: 'mod',
  ctrl: 'ctrl',
  control: 'ctrl',
  meta: 'meta',
  cmd: 'meta',
  command: 'meta',
  '⌘': 'meta',
  shift: 'shift',
  alt: 'alt',
  option: 'alt',
  '⌥': 'alt',
};

function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
   
  return /mac|iphone|ipad|ipod/i.test(navigator.platform);
}

function parseHotkey(spec: string): ParsedHotkey | null {
  const parts = spec.split('+').map((part) => part.trim());
  const key = parts.pop() ?? '';
  if (key === '') return null;
  const modifiers = new Set<ModifierName>();
  for (const part of parts) {
    const name = MODIFIER_ALIASES[part.toLowerCase()];
    if (name === undefined) return null;
    modifiers.add(name === 'mod' ? (isMacPlatform() ? 'meta' : 'ctrl') : name);
  }
  return { modifiers, key };
}

function matchesSpec(spec: string, event: KeyboardEvent): boolean {
  const parsed = parseHotkey(spec);
  if (parsed === null) return false;
  return matchesParsedHotkey(parsed, event);
}

function matchesParsedHotkey(parsed: ParsedHotkey, event: KeyboardEvent): boolean {
  const { modifiers, key } = parsed;
  if (modifiers.has('ctrl') && !event.ctrlKey) return false;
  if (modifiers.has('shift') && !event.shiftKey) return false;
  if (modifiers.has('alt') && !event.altKey) return false;
  if (modifiers.has('meta') && !event.metaKey) return false;
  if (!modifiers.has('ctrl') && event.ctrlKey) return false;
  if (!modifiers.has('alt') && event.altKey) return false;
  if (!modifiers.has('meta') && event.metaKey) return false;
  return key.length === 1
    ? event.key.toLowerCase() === key.toLowerCase()
    : event.key === key;
}

function parseSequenceSpec(spec: string): ParsedHotkey[] | null {
  const steps: ParsedHotkey[] = [];
  for (const part of spec.split(/\s+/)) {
    if (part === '') continue;
    const parsed = parseHotkey(part);
    if (parsed === null) return null;
    steps.push(parsed);
  }
  return steps.length >= 2 ? steps : null;
}

function isTargetEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function hotkey(...specs: [string, ...string[]]): string {
  return specs.join(',');
}

export function useHotkeys(
  hotkeys: Record<string, HotkeyHandler>,
  options: UseHotkeysOptions = {}
): void {
  const {
    enabled = true,
    target,
    eventName = 'keydown',
    allowInInput = false,
    sequenceTimeout = 1000,
  } = options;

  const hotkeysRef = useRef(hotkeys);
  useEffect(() => {
    hotkeysRef.current = hotkeys;
  });

  const sequenceRef = useRef<SequenceState>({ progress: new Map(), timer: null });

  useEffect(() => {
    if (!enabled) return;
    const node: Window | HTMLElement | null =
      target === undefined ? window : 'current' in target ? target.current : target;
    if (node === null) return;

    const clearSequenceTimer = (): void => {
      const state = sequenceRef.current;
      if (state.timer !== null) {
        clearTimeout(state.timer);
        state.timer = null;
      }
    };
    const resetSequence = (): void => {
      clearSequenceTimer();
      sequenceRef.current.progress.clear();
    };

    const listener = (event: Event): void => {
      const keyboardEvent = event as KeyboardEvent;
      if (!allowInInput && isTargetEditable(keyboardEvent.target)) return;
      const map = hotkeysRef.current;
      const next = new Map<string, number>();

      for (const recordKey of Object.keys(map)) {
        let fired = false;
        for (const rawSpec of recordKey.split(',')) {
          const spec = rawSpec.trim();
          if (!/\s/.test(spec)) {
            if (matchesSpec(spec, keyboardEvent)) {
              fired = true;
              break;
            }
            continue;
          }
          const steps = parseSequenceSpec(spec);
          if (steps === null) continue;
          const prev = sequenceRef.current.progress.get(spec) ?? 0;
          const expected = steps[prev];
          if (expected !== undefined && matchesParsedHotkey(expected, keyboardEvent)) {
            if (prev + 1 === steps.length) {
              fired = true;
              break;
            }
            next.set(spec, prev + 1);
          } else {
            const first = steps[0];
            if (first !== undefined && matchesParsedHotkey(first, keyboardEvent)) {
              next.set(spec, 1);
            }
          }
        }
        if (fired) {
          const handler = map[recordKey];
          if (!handler) continue;
          resetSequence();
          keyboardEvent.preventDefault();
          keyboardEvent.stopPropagation();
          handler(keyboardEvent);
          return;
        }
      }

      if (next.size > 0) {
        clearSequenceTimer();
        sequenceRef.current.progress = next;
        sequenceRef.current.timer = setTimeout(() => {
          sequenceRef.current.progress.clear();
          sequenceRef.current.timer = null;
        }, sequenceTimeout);
      } else {
        resetSequence();
      }
    };
    node.addEventListener(eventName, listener);
    return () => {
      node.removeEventListener(eventName, listener);
      resetSequence();
    };
  }, [enabled, target, eventName, allowInInput, sequenceTimeout]);
}

export type { UseHotkeysOptions };
