import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../dist'
);
const built = existsSync(path.join(distDir, 'css'));

const PANEL_FAMILIES = [
  'dialog',
  'drawer',
  'bottom-sheet',
  'popover',
  'popconfirm',
  'menu',
  'dropdown-menu',
  'context-menu',
  'select',
  'combobox',
  'datepicker',
  'time-picker',
  'date-range-picker',
  'tree-select',
  'cascader',
  'command',
  'hover-card',
  'navigation-menu',
  'notification-center',
  'sidebar',
  'app-shell',
] as const;

const REMOVED_FAMILIES: Record<string, string> = {
  tooltip: 'content-sized bubble — no box-dimension declaration',
  toast: 'content-sized panel; only inner icon controls declare sizes',
  carousel: 'no sized box — only a min-width: 0 flex guard',
  splitter:
    'divider hit strip is content-box by design (2px bar + symmetric padding = 24px target, 44px coarse); panes only carry min-width/min-height 0 flex guards',
};

const familyCss = (family: string) =>
  readFileSync(path.join(distDir, 'css', `${family}.css`), 'utf8');

const contract = built ? describe : describe.skip;
contract('dist 面板家族 css 的 box-sizing 契约', () => {
  it.each(PANEL_FAMILIES)('%s.css 声明盒尺寸的盒使用 border-box', (family) => {
    expect(familyCss(family)).toMatch(/box-sizing:\s*border-box/);
  });

  it('PANEL_FAMILIES 与 REMOVED_FAMILIES 不重叠且文件都存在', () => {
    const overlap = Object.keys(REMOVED_FAMILIES).filter((name) =>
      (PANEL_FAMILIES as readonly string[]).includes(name)
    );
    expect(overlap).toEqual([]);
    for (const name of Object.keys(REMOVED_FAMILIES)) {
      expect(familyCss(name)).toBeTruthy();
    }
  });
});
