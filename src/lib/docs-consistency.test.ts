import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { expect } from 'vitest';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..'
);

function read(rel: string): string {
  return readFileSync(path.join(repoRoot, rel), 'utf8');
}

const props = JSON.parse(read('src/generated/props.json')) as {
  components: Record<string, unknown>;
};
const componentCount = Object.keys(props.components).length;
const groupCount = (read('src/views/Layout/component-groups.ts').match(
  /^ {4}group: '.+',$/gm
) ?? []).length;

describe('README component counts', () => {
  it('README.md matches the generated props and component groups', () => {
    const match = /:\s*(\d+) components in (\d+) groups/.exec(read('README.md'));
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBe(componentCount);
    expect(Number(match![2])).toBe(groupCount);
  });

  it('README-zh_CN.md matches the generated props and component groups', () => {
    const match = /；(\d+) 个组件、(\d+) 大分组/.exec(read('README-zh_CN.md'));
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBe(componentCount);
    expect(Number(match![2])).toBe(groupCount);
  });
});
