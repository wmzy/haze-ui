import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { expect } from 'vitest';

import { readComponentGroups } from '../../scripts/component-groups.mjs';
import { generateLlms } from '../../scripts/generate-llms.mjs';
import { generateLlmsFull } from '../../scripts/generate-llms-full.mjs';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../..'
);

function read(rel: string): string {
  return readFileSync(path.join(repoRoot, rel), 'utf8');
}

const pkg = JSON.parse(read('package.json')) as {
  peerDependencies: { react: string };
};
const registry = JSON.parse(read('registry.json')) as {
  items: { name: string; type: string }[];
};
type SidebarGroup = { group: string; items: { name: string; route: string }[] };
const sidebar = readComponentGroups(repoRoot).groups as SidebarGroup[];
// "N components in M groups" is the user-facing count: the sidebar contract
// behind both the docs navigation and the llms.txt component listing.
const componentCount = sidebar.reduce((sum, group) => sum + group.items.length, 0);
const groupCount = sidebar.length;
const reactPeer = `\`react: ${pkg.peerDependencies.react}\``;

const count = (text: string, re: RegExp): number => Number(re.exec(text)?.[1]);
const countMatches = (text: string, re: RegExp): number =>
  (text.match(re) ?? []).length;

describe('README component counts', () => {
  it('README.md matches the sidebar component groups', () => {
    const text = read('README.md');
    expect(count(text, /:\s*(\d+) components in/)).toBe(componentCount);
    expect(count(text, /components in (\d+) groups/)).toBe(groupCount);
  });

  it('README-zh_CN.md matches the sidebar component groups', () => {
    const text = read('README-zh_CN.md');
    expect(count(text, /；(\d+) 个组件、/)).toBe(componentCount);
    expect(count(text, /个组件、(\d+) 大分组/)).toBe(groupCount);
  });
});

describe('README parity', () => {
  const en = read('README.md');
  const zh = read('README-zh_CN.md');

  it('both languages carry the same sections and the same number of highlights', () => {
    expect(countMatches(zh, /^## /gm)).toBe(countMatches(en, /^## /gm));
    expect(countMatches(zh, /^- \*\*/gm)).toBe(countMatches(en, /^- \*\*/gm));
  });

  it('both languages state the React peer range from package.json', () => {
    expect(en).toContain(reactPeer);
    expect(zh).toContain(`\`${pkg.peerDependencies.react}\``);
  });
});

describe('tracked llms outputs are fresh', () => {
  it('llms.txt equals what scripts/generate-llms.mjs renders', () => {
    expect(read('llms.txt').trimEnd()).toBe(generateLlms(repoRoot).trimEnd());
  });

  it('llms-full.txt equals what scripts/generate-llms-full.mjs renders', () => {
    expect(read('llms-full.txt').trimEnd()).toBe(
      generateLlmsFull(repoRoot).trimEnd()
    );
  });

  it('llms.txt states the README component count and the React peer range', () => {
    const text = read('llms.txt');
    expect(count(text, /(\d+) components in/)).toBe(componentCount);
    expect(count(text, /components in (\d+) groups/)).toBe(groupCount);
    expect(text).toContain(reactPeer);
  });
});

describe('registry/README.md counts', () => {
  const byType = (type: string) =>
    registry.items.filter((item) => item.type === type).length;

  it('matches the generated registry.json', () => {
    const text = read('registry/README.md');
    expect(count(text, /(\d+) css\s+families/)).toBe(byType('registry:ui'));
    expect(count(text, /(\d+) vendored\s+full-page blocks/)).toBe(
      byType('registry:block')
    );
    expect(count(text, /(\d+) items total/)).toBe(registry.items.length);
  });
});
