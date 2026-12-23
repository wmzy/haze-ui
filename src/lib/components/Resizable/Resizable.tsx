import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import type { ControlOrValue } from 'react-use-control';

import { css } from '@linaria/core';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { isControl, useControl, useThru, watch } from 'react-use-control';

import {
  axisKeyDelta,
  endPointerDrag,
  gripMirrored,
} from '../../utils/grip-gesture';
import { gripBase, gripHorizontal, gripVertical } from '../../utils/grip-skin';
import { clamp } from '../../utils/math';
import { capturePointer } from '../../utils/pointer-capture';

type PanelSizes = Record<string, number>;

type PanelApi = {
  fixed: boolean;
  defaultSize: number;
  minSize: number;
  maxSize: number | undefined;
  collapsed: boolean;
  setCollapsed: (next: boolean) => void;
};

type ResizableContextValue = {
  direction: 'horizontal' | 'vertical';
  sizes: PanelSizes;
  applySizes: (patch: PanelSizes) => boolean;
  commitSizes: () => void;
  clearOverride: (id: string) => void;
  getPanelApi: (id: string | undefined) => PanelApi | undefined;
  registerPanel: (id: string, api: PanelApi) => () => void;
  markGesture: (ids: readonly string[]) => void;
  endGesture: () => void;
  isGesturePanel: (id: string) => boolean;
};

const ResizableContext = createContext<ResizableContextValue | undefined>(
  undefined
);

function useResizableContext() {
  const ctx = useContext(ResizableContext);
  if (!ctx) {
    throw new Error(
      'Resizable sub-components must be used within <ResizableGroup>'
    );
  }
  return ctx;
}

const KEYBOARD_STEP = 16;

const noop = (): void => undefined;

const EMPTY_GESTURE_IDS: ReadonlySet<string> = new Set<string>();

function panelSibling(
  el: HTMLElement,
  dir: 'previousElementSibling' | 'nextElementSibling'
): HTMLElement | undefined {
  let node: Element | null = el[dir];
  while (node !== null) {
    if (
      node instanceof HTMLElement &&
      node.dataset.slot === 'resizable-panel'
    ) {
      return node;
    }
    if (
      node instanceof HTMLElement &&
      node.dataset.slot === 'resizable-group'
    ) {
      return undefined;
    }
    node = node[dir];
  }
  return undefined;
}

function readFixedSize(panel: HTMLElement | undefined): number | undefined {
  if (panel?.dataset.slot !== 'resizable-panel') {
    return undefined;
  }
  if (panel.dataset.collapsed !== undefined) return 0;
  if (panel.style.flexGrow === '1') return undefined;
  const px = Number.parseFloat(panel.style.flexBasis);
  return Number.isFinite(px) ? px : undefined;
}

type ResizableGroupProps = {
  direction?: 'horizontal' | 'vertical';
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onResizeCommit?: (sizes: Record<string, number>) => void;
};

const groupBase = css`
  display: flex;
  overflow: hidden;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  flex: 1 1 0;
`;

const groupHorizontal = css`
  flex-direction: row;
  height: 100%;
`;

const groupVertical = css`
  flex-direction: column;
  width: 100%;
`;

export function ResizableGroup({
  direction = 'horizontal',
  children,
  className,
  style,
  onResizeCommit,
}: ResizableGroupProps) {
  const [sizes, setSizes] = useState<PanelSizes>({});
  const sizesRef = useRef<PanelSizes>({});
  const panelsRef = useRef(new Map<string, PanelApi>());
  const gestureIdsRef = useRef<ReadonlySet<string>>(EMPTY_GESTURE_IDS);
  const [gestureVersion, setGestureVersion] = useState(0);

  const applySizes = useCallback((patch: PanelSizes): boolean => {
    const prev = sizesRef.current;
    const next: PanelSizes = {};
    for (const [id, px] of Object.entries(prev)) {
      if (id in patch) continue;
      next[id] = px;
    }
    let changed = false;
    for (const [id, px] of Object.entries(patch)) {
      const api = panelsRef.current.get(id);
      const before = prev[id] ?? api?.defaultSize;
      if (before === px) continue;
      changed = true;
      if (px === api?.defaultSize) continue;
      next[id] = px;
    }
    if (changed) {
      sizesRef.current = next;
      setSizes(next);
    }
    return changed;
  }, []);

  const commitSizes = useCallback(() => {
    if (!onResizeCommit) return;
    const record: Record<string, number> = {};
    for (const [id, api] of panelsRef.current) {
      if (!api.fixed) continue;
      record[id] = api.collapsed
        ? 0
        : (sizesRef.current[id] ?? api.defaultSize);
    }
    onResizeCommit(record);
  }, [onResizeCommit]);

  const clearOverride = useCallback((id: string) => {
    if (!(id in sizesRef.current)) return;
    const next: PanelSizes = {};
    for (const [key, px] of Object.entries(sizesRef.current)) {
      if (key !== id) next[key] = px;
    }
    sizesRef.current = next;
    setSizes(next);
  }, []);

  const markGesture = useCallback((ids: readonly string[]) => {
    gestureIdsRef.current = new Set(ids);
    setGestureVersion((v) => v + 1);
  }, []);

  const endGesture = useCallback(() => {
    gestureIdsRef.current = EMPTY_GESTURE_IDS;
    setGestureVersion((v) => v + 1);
  }, []);

  const isGesturePanel = useCallback(
    (id: string) => gestureIdsRef.current.has(id),
    []
  );

  const getPanelApi = useCallback(
    (id: string | undefined) =>
      id !== undefined ? panelsRef.current.get(id) : undefined,
    []
  );

  const registerPanel = useCallback((id: string, api: PanelApi) => {
    panelsRef.current.set(id, api);
    return () => {
      panelsRef.current.delete(id);
    };
  }, []);

  const contextValue = useMemo<ResizableContextValue>(
    () => ({
      direction,
      sizes,
      applySizes,
      commitSizes,
      clearOverride,
      getPanelApi,
      registerPanel,
      markGesture,
      endGesture,
      isGesturePanel,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- gestureVersion invalidates the context so consumers re-read the gesture ref; it is deliberately not part of the value.
    [
      direction,
      sizes,
      applySizes,
      commitSizes,
      clearOverride,
      getPanelApi,
      registerPanel,
      markGesture,
      endGesture,
      isGesturePanel,
      gestureVersion,
    ]
  );

  return (
    <ResizableContext.Provider value={contextValue}>
      <div
        data-slot="resizable-group"
        x-class={[
          groupBase,
          direction === 'horizontal' ? groupHorizontal : groupVertical,
          className,
        ]}
        style={style}
      >
        {children}
      </div>
    </ResizableContext.Provider>
  );
}

type ResizablePanelProps = {
  id: string;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  collapsed?: ControlOrValue<boolean>;
  onCollapsedChange?: (collapsed: boolean) => void;
  children: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'id'>;

const panelBase = css`
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  overflow: auto;
`;

const panelCollapsed = css`
  overflow: hidden;
  visibility: hidden;
`;

export function ResizablePanel({
  id,
  defaultSize,
  minSize,
  maxSize,
  collapsible = false,
  collapsed: collapsedControl,
  onCollapsedChange,
  children,
  className,
  style,
  ...rest
}: ResizablePanelProps) {
  const { sizes, registerPanel, clearOverride, isGesturePanel } =
    useResizableContext();

  const declarationRef = useRef({ defaultSize, minSize, maxSize });
  useEffect(() => {
    const declared = declarationRef.current;
    const changed =
      declared.defaultSize !== defaultSize ||
      declared.minSize !== minSize ||
      declared.maxSize !== maxSize;
    if (!changed) return;
    if (isGesturePanel(id)) return;
    declarationRef.current = { defaultSize, minSize, maxSize };
    clearOverride(id);
  });

  const controlled = isControl(collapsedControl);
  const [collapsed, setCollapsed] = useControl(
    useThru(
      controlled ? collapsedControl : undefined,
      watch((next: boolean) => onCollapsedChange?.(next))
    ),
    controlled ? false : collapsedControl ?? false
  );
  const effectiveCollapsed = collapsible && collapsed;

  useEffect(
    () =>
      registerPanel(id, {
        fixed: defaultSize !== undefined,
        defaultSize: defaultSize ?? 0,
        minSize: minSize ?? 0,
        maxSize,
        collapsed: effectiveCollapsed,
        setCollapsed: collapsible ? setCollapsed : noop,
      }),
    [
      registerPanel,
      id,
      defaultSize,
      minSize,
      maxSize,
      effectiveCollapsed,
      collapsible,
      setCollapsed,
    ]
  );

  const overridden = sizes[id];
  const flexStyle: CSSProperties = effectiveCollapsed
    ? { flexGrow: 0, flexShrink: 0, flexBasis: '0px' }
    : defaultSize === undefined
      ? { flexGrow: 1, flexShrink: 1, flexBasis: '0px' }
      : {
          flexGrow: 0,
          flexShrink: 0,
          flexBasis: `${overridden ?? defaultSize}px`,
        };

  return (
    <div
      data-slot="resizable-panel"
      data-panel-id={id}
      data-collapsed={effectiveCollapsed || undefined}
      x-class={[panelBase, effectiveCollapsed && panelCollapsed, className]}
      style={{ ...style, ...flexStyle }}
      {...rest}
    >
      {children}
    </div>
  );
}

type ResizableHandleProps = {
  className?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'className'>;

const handleExtras = css`
  touch-action: none;

  &:has(+ [data-slot='resizable-panel'][data-collapsed]) {
    cursor: pointer;
  }
`;

type PanelSide = {
  id: string;
  start: number;
  min: number;
  max: number | undefined;
  defaultSize: number;
};

type DragState = {
  pointerId: number;
  origin: number;
  lead: PanelSide | null;
  trail: PanelSide | null;
  pairSum: number | null;
};

function resizePatch(
  lead: PanelSide | null,
  trail: PanelSide | null,
  pairSum: number | null,
  delta: number
): PanelSizes {
  const patch: PanelSizes = {};
  if (lead !== null && trail !== null && pairSum !== null) {
    const lo = Math.max(
      lead.min,
      pairSum - (trail.max ?? Number.POSITIVE_INFINITY)
    );
    const hi = Math.min(
      lead.max ?? Number.POSITIVE_INFINITY,
      pairSum - trail.min
    );
    const nextLead = clamp(lead.start + delta, lo, hi);
    patch[lead.id] = nextLead;
    patch[trail.id] = pairSum - nextLead;
    return patch;
  }
  if (lead !== null) {
    patch[lead.id] = clamp(lead.start + delta, lead.min, lead.max ?? Infinity);
    return patch;
  }
  if (trail !== null) {
    patch[trail.id] = clamp(trail.start - delta, trail.min, trail.max ?? Infinity);
    return patch;
  }
  return patch;
}

export function ResizableHandle({
  className,
  ...rest
}: ResizableHandleProps) {
  const { direction, applySizes, commitSizes, getPanelApi, markGesture, endGesture } =
    useResizableContext();
  const handleRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragChangedRef = useRef(false);

  useEffect(
    () => () => {
      if (dragRef.current !== null) {
        dragRef.current = null;
        endGesture();
      }
    },
    [endGesture]
  );

  const mirrored = (): boolean =>
    gripMirrored(direction, handleRef.current);

  const [aria, setAria] = useState<
    { now: number; min?: number; max?: number } | undefined
  >(undefined);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally runs after every commit to re-measure the neighboring fixed panel; deps would stop it from updating on resize-driven layout changes.
  useEffect(() => {
    const el = handleRef.current;
    if (el === null) return;
    const read = (panel: HTMLElement | undefined) => {
      const now = readFixedSize(panel);
      if (now === undefined) return undefined;
      const panelId = panel?.dataset.panelId;
      const api =
        panelId === undefined ? undefined : getPanelApi(panelId);
      return { now, min: api?.minSize, max: api?.maxSize };
    };
    const next =
      read(panelSibling(el, 'previousElementSibling')) ??
      read(panelSibling(el, 'nextElementSibling'));
    setAria((prev) =>
      prev?.now === next?.now && prev?.min === next?.min && prev?.max === next?.max
        ? prev
        : next
    );
  });

  const axisOf = (event: ReactPointerEvent<HTMLDivElement>): number =>
    direction === 'horizontal' ? event.clientX : event.clientY;

  const describeSide = (
    panel: HTMLElement | undefined
  ): PanelSide | null => {
    const panelId = panel?.dataset.panelId;
    if (panel === undefined || panelId === undefined) return null;
    const api = getPanelApi(panelId);
    if (api === undefined || api.collapsed || !api.fixed) return null;
    const start = readFixedSize(panel);
    if (start === undefined) return null;
    return {
      id: panelId,
      start,
      min: api.minSize,
      max: api.maxSize,
      defaultSize: api.defaultSize,
    };
  };

  const collapsedApi = (
    panel: HTMLElement | undefined
  ): PanelApi | undefined => {
    const api = getPanelApi(panel?.dataset.panelId);
    return api?.collapsed ? api : undefined;
  };

  const sidesOf = (el: HTMLElement) => ({
    lead: describeSide(panelSibling(el, 'previousElementSibling')),
    trail: describeSide(panelSibling(el, 'nextElementSibling')),
    expand: collapsedApi(panelSibling(el, 'previousElementSibling')) ??
      collapsedApi(panelSibling(el, 'nextElementSibling')),
  });

  const resetNeighbors = (el: HTMLElement) => {
    const { lead, trail } = sidesOf(el);
    const patch: PanelSizes = {};
    if (lead !== null) patch[lead.id] = lead.defaultSize;
    if (trail !== null) patch[trail.id] = trail.defaultSize;
    if (applySizes(patch)) commitSizes();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const el = event.currentTarget;
    const { lead, trail, expand } = sidesOf(el);
    if (expand !== undefined) {
      event.preventDefault();
      expand.setCollapsed(false);
      return;
    }
    if (lead === null && trail === null) return;
    event.preventDefault();
    const gestureIds: string[] = [];
    if (lead !== null) gestureIds.push(lead.id);
    if (trail !== null) gestureIds.push(trail.id);
    markGesture(gestureIds);
    dragRef.current = {
      pointerId: event.pointerId,
      origin: axisOf(event),
      lead,
      trail,
      pairSum: lead !== null && trail !== null ? lead.start + trail.start : null,
    };
    dragChangedRef.current = false;
    capturePointer(el, event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    const rawDelta = axisOf(event) - drag.origin;
    const patch = resizePatch(
      drag.lead,
      drag.trail,
      drag.pairSum,
      mirrored() ? -rawDelta : rawDelta
    );
    if (applySizes(patch)) dragChangedRef.current = true;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!endPointerDrag(dragRef, event)) return;
    if (event.type === 'pointerup' && dragChangedRef.current) {
      commitSizes();
    }
    dragChangedRef.current = false;
    endGesture();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const { key } = event;
    const el = event.currentTarget;
    const { lead, trail, expand } = sidesOf(el);

    if (expand !== undefined) {
      if (key === 'Enter') {
        event.preventDefault();
        expand.setCollapsed(false);
      }
      return;
    }
    if (key === 'Enter') {
      event.preventDefault();
      resetNeighbors(el);
      return;
    }
    const delta = axisKeyDelta(key, {
      orientation: direction,
      rtl: mirrored(),
      step: KEYBOARD_STEP,
    });
    if (delta === null) return;
    if (lead === null && trail === null) return;
    event.preventDefault();
    const pairSum =
      lead !== null && trail !== null ? lead.start + trail.start : null;
    if (applySizes(resizePatch(lead, trail, pairSum, delta))) {
      commitSizes();
    }
  };

  return (
    <div
      ref={handleRef}
      data-slot="resizable-handle"
      {...rest}
      role="separator"
      aria-orientation={direction === 'horizontal' ? 'vertical' : 'horizontal'}
      tabIndex={0}
      aria-valuenow={aria?.now}
      aria-valuemin={aria?.min}
      aria-valuemax={aria?.max}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={() => {
        const el = handleRef.current;
        if (el !== null) resetNeighbors(el);
      }}
      x-class={[
        gripBase,
        handleExtras,
        direction === 'horizontal' ? gripHorizontal : gripVertical,
        className,
      ]}
    />
  );
}

export type {
  ResizableGroupProps,
  ResizablePanelProps,
  ResizableHandleProps,
};
