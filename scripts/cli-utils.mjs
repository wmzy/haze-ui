import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const defaultRoot = () =>
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function invokedDirectly(moduleUrl) {
  if (!process.argv[1]) return false;
  try {
    return moduleUrl === pathToFileURL(path.resolve(process.argv[1])).href;
  } catch {
    return false;
  }
}

export function exitWithError(name, error) {
  console.error(
    `${name}: ${error instanceof Error ? error.stack : String(error)}`
  );
  process.exit(1);
}

export function runCli(name, task) {
  const started = Date.now();
  try {
    console.log(`${name}: ${task(started)}`);
  } catch (error) {
    exitWithError(name, error);
  }
}

export const wroteLine = (started, changed, files) =>
  `${changed ? 'wrote' : 'unchanged'} ${[files]
    .flat()
    .map((file) => path.relative(defaultRoot(), file))
    .join(' + ')} in ${Date.now() - started}ms`;

export const failFor = (name) => (message) => {
  console.error(`${name}: ${message}`);
  process.exit(1);
};

export function readJson(rootDir, relPath, { optional = false, hint } = {}) {
  const file = path.join(rootDir, relPath);
  if (!existsSync(file)) {
    if (optional) return null;
    throw new Error(
      `${relPath} not found${hint === undefined ? '' : ` — ${hint}`}`
    );
  }
  return JSON.parse(readFileSync(file, 'utf8'));
}
