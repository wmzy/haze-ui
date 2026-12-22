import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { defaultRoot } from './cli-utils.mjs';

const target = resolve(defaultRoot(), 'src/generated/version.json');

function git(args) {
  try {
    const out = execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out.trim() || null;
  } catch {
    return null;
  }
}

function resolveChannel() {
  const fromEnv = process.env.HAZE_DOCS_CHANNEL;
  if (fromEnv != null) {
    if (fromEnv !== 'stable' && fromEnv !== 'dev') {
      throw new Error(
        `HAZE_DOCS_CHANNEL must be 'stable' or 'dev', got '${fromEnv}'`
      );
    }
    return fromEnv;
  }
  return git(['describe', '--tags', '--exact-match', 'HEAD'])
    ? 'stable'
    : 'dev';
}

const gitTag = git(['describe', '--tags', '--abbrev=0']);
const commit = git(['rev-parse', 'HEAD']);
const next = {
  version: gitTag ?? 'dev',
  gitTag,
  commit,
  channel: resolveChannel(),
  buildDate: new Date().toISOString(),
};

let current = null;
try {
  current = JSON.parse(readFileSync(target, 'utf8'));
} catch {
}

const derivedUnchanged =
  current != null &&
  current.version === next.version &&
  current.gitTag === next.gitTag &&
  current.commit === next.commit &&
  current.channel === next.channel &&
  typeof current.buildDate === 'string';

if (derivedUnchanged) {
  console.log(
    `version.json up to date: ${next.version} (${next.channel}) @ ${commit ?? 'unknown'}`
  );
} else {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(next, null, 2)}\n`);
  console.log(
    `version.json written: ${next.version} (${next.channel}) @ ${commit ?? 'unknown'}`
  );
}
