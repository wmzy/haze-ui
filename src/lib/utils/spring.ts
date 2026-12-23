export type SpringConfig = {
  stiffness?: number;
  damping?: number;
  mass?: number;
  restDelta?: number;
  restSpeed?: number;
};

export type SpringState = {
  value: number;
  velocity: number;
};

export const DEFAULT_SPRING: Required<SpringConfig> = {
  stiffness: 260,
  damping: 30,
  mass: 1,
  restDelta: 0.25,
  restSpeed: 0.25,
};

/**
 * One semi-implicit Euler step. `velocity` is in units/second, dt in seconds.
 * Clamped substeps keep large frame gaps from exploding the integration.
 */
export function stepSpring(
  state: SpringState,
  target: number,
  dt: number,
  config: SpringConfig = {}
): SpringState {
  const { stiffness, damping, mass } = { ...DEFAULT_SPRING, ...config };
  const seconds = Math.max(0, Math.min(dt, 0.064));
  if (seconds === 0) return state;

  const displacement = state.value - target;
  const acceleration =
    (-stiffness * displacement - damping * state.velocity) / mass;
  const velocity = state.velocity + acceleration * seconds;
  return {
    value: state.value + velocity * seconds,
    velocity,
  };
}

export function isSpringAtRest(
  state: SpringState,
  target: number,
  config: SpringConfig = {}
): boolean {
  const { restDelta, restSpeed } = { ...DEFAULT_SPRING, ...config };
  return (
    Math.abs(state.value - target) <= restDelta &&
    Math.abs(state.velocity) <= restSpeed
  );
}

export type AnimateSpringOptions = {
  from: number;
  to: number;
  /** Initial velocity in units/second so an interrupted gesture carries momentum. */
  velocity?: number;
  config?: SpringConfig;
  onUpdate: (value: number) => void;
  onComplete?: () => void;
  /** Return true to skip motion (e.g. prefers-reduced-motion). */
  skip?: () => boolean;
};

/**
 * RequestAnimationFrame-driven interruptible spring. Returns a cancel handle
 * that stops the loop without calling onComplete.
 */
export function animateSpring({
  from,
  to,
  velocity = 0,
  config = {},
  onUpdate,
  onComplete,
  skip,
}: AnimateSpringOptions): () => void {
  if (
    skip?.() ||
    typeof requestAnimationFrame !== 'function' ||
    typeof performance === 'undefined'
  ) {
    onUpdate(to);
    onComplete?.();
    return () => undefined;
  }

  let cancelled = false;
  let frame: number | null = null;
  let previous = performance.now();
  let state: SpringState = { value: from, velocity };

  const tick = (now: number) => {
    if (cancelled) return;
    const dt = Math.max(0, (now - previous) / 1000);
    previous = now;
    state = stepSpring(state, to, dt, config);
    if (isSpringAtRest(state, to, config)) {
      onUpdate(to);
      onComplete?.();
      return;
    }
    onUpdate(state.value);
    frame = requestAnimationFrame(tick);
  };

  frame = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    if (frame !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(frame);
    }
  };
}
