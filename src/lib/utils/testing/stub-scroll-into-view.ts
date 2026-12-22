import { vi } from 'vitest';

type ScrollIntoViewFn<E extends Element> = (
  this: E,
  arg?: ScrollIntoViewOptions
) => void;

export function stubScrollIntoView<E extends Element = Element>(
  impl?: ScrollIntoViewFn<E>
) {
  const proto = Element.prototype as { scrollIntoView?: unknown };
  const hadOwn = Object.prototype.hasOwnProperty.call(
    proto,
    'scrollIntoView'
  );
  const original = proto.scrollIntoView;
  const fn = vi.fn(impl);
  proto.scrollIntoView = fn;
  return {
    fn,
    restore: () => {
      if (hadOwn) proto.scrollIntoView = original;
      else delete proto.scrollIntoView;
    },
  };
}
