import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';


const libDir = join(process.cwd(), 'src', 'lib');

const NO_DOM_COMPONENTS = new Set(['LocaleProvider', 'ConfigProvider']);

function listSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listSourceFiles(full));
    } else if (
      /\.(tsx|ts)$/.test(entry.name) &&
      !entry.name.endsWith('.test.tsx') &&
      !entry.name.endsWith('.test.ts')
    ) {
      out.push(full);
    }
  }
  return out;
}

function referencesDataSlot(dir: string): boolean {
  return listSourceFiles(dir).some((file) => {
    const source = readFileSync(file, 'utf8');
    return (
      source.includes('data-slot=') ||
      source.includes("'data-slot':") ||
      source.includes('slotName=')
    );
  });
}

describe('data-slot coverage', () => {
  const componentsDir = join(libDir, 'components');

  it('scans a non-empty component tree', () => {
    expect(existsSync(componentsDir)).toBe(true);
    const dirs = readdirSync(componentsDir, { withFileTypes: true }).filter(
      (entry) => entry.isDirectory(),
    );
    expect(dirs.length).toBeGreaterThan(100);
  });

  it('every DOM-rendering component directory references data-slot', () => {
    const offenders: string[] = [];
    for (const entry of readdirSync(componentsDir, {
      withFileTypes: true,
    })) {
      if (!entry.isDirectory()) continue;
      if (NO_DOM_COMPONENTS.has(entry.name)) continue;
      if (!referencesDataSlot(join(componentsDir, entry.name))) {
        offenders.push(entry.name);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('shared DOM-rendering utils carry data-slot', () => {
    expect(readFileSync(join(libDir, 'utils', 'floating.tsx'), 'utf8')).toContain(
      'data-slot=',
    );
    expect(readFileSync(join(libDir, 'utils', 'sortable.tsx'), 'utf8')).toContain(
      'data-slot=',
    );
  });
});
