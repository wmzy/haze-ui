
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const libDir = path.dirname(fileURLToPath(import.meta.url));
const componentsDir = path.join(libDir, 'components');

function collectComponentSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectComponentSources(full);
    return entry.name.endsWith('.tsx') && !entry.name.endsWith('.test.tsx')
      ? [full]
      : [];
  });
}

const nativePropsArm =
  /\bOmit\s*<\s*ComponentPropsWithoutRef\s*<|&\s*ComponentPropsWithoutRef\s*</;

const componentExport =
  /export\s+default\s+(?:function\s+[A-Z]|forwardRef|memo)|export\s+(?:function|const)\s+[A-Z]/;

const restSpread = /\{\s*\.\.\.\s*(?:rest|props)(?:\s+as\s+[^}]+)?\s*\}/;

const EXCEPTIONS: Record<string, string> = {
};

const files = collectComponentSources(componentsDir).sort();
const rel = (file: string) => path.relative(libDir, file);
const inScope = files.filter((file) => {
  const source = readFileSync(file, 'utf8');
  return nativePropsArm.test(source) && componentExport.test(source);
});

describe('rest forwarding contract (src/lib/components)', () => {
  it('scans a populated component tree', () => {
    expect(files.length).toBeGreaterThan(100);
    expect(inScope.length).toBeGreaterThan(40);
  });

  it('every component with a native props arm spreads {...rest}', () => {
    const violations = inScope
      .filter((file) => !(rel(file) in EXCEPTIONS))
      .filter((file) => !restSpread.test(readFileSync(file, 'utf8')))
      .map(rel);
    expect(violations).toEqual([]);
  });

  it('exception list entries are justified and not stale', () => {
    const problems: string[] = [];
    for (const [file, reason] of Object.entries(EXCEPTIONS)) {
      if (reason.trim().length <= 20) {
        problems.push(`${file}: exception needs a substantive reason`);
      }
      const full = path.join(libDir, file);
      if (!existsSync(full)) {
        problems.push(`${file}: exception points at a missing file`);
        continue;
      }
      const source = readFileSync(full, 'utf8');
      if (!(nativePropsArm.test(source) && componentExport.test(source))) {
        problems.push(`${file}: exempted file is not in scope, remove the entry`);
      }
      if (restSpread.test(source)) {
        problems.push(
          `${file}: exempted file already spreads {...rest}, remove the stale entry`,
        );
      }
    }
    expect(problems).toEqual([]);
  });
});
