import type {Name} from 'react-f0rm';

const numericSegment = /^-?\d+$/;

export function toSegments(name: Name): (string | number)[] {
  if (Array.isArray(name)) return name;
  const segments: (string | number)[] = [];
  let current = '';
  const flush = () => {
    if (numericSegment.test(current)) {
      throw new TypeError(
        `Numeric path segment must use bracket notation (path: ${name})`
      );
    }
    segments.push(current);
    current = '';
  };
  for (let i = 0; i < name.length; i++) {
    const char = name[i]!;
    if (char === '.') {
      if (current !== '') flush();
    } else if (char === '[') {
      if (current !== '') flush();
      const quote = name[i + 1];
      if (quote === '"' || quote === "'") {
        const close = name.indexOf(quote, i + 2);
        if (close === -1) {
          throw new TypeError(`Unterminated quote in path: ${name}`);
        }
        if (name[close + 1] !== ']') {
          throw new TypeError(`Expected "]" after quoted segment in path: ${name}`);
        }
        segments.push(name.slice(i + 2, close));
        i = close + 1;
      } else {
        const close = name.indexOf(']', i + 1);
        if (close === -1) {
          throw new TypeError(`Unterminated bracket in path: ${name}`);
        }
        const raw = name.slice(i + 1, close);
        segments.push(numericSegment.test(raw) ? Number(raw) : raw);
        i = close;
      }
    } else {
      current += char;
    }
  }
  if (current !== '' || segments.length === 0) flush();
  return segments;
}
