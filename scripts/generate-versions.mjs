import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { defaultRoot } from './cli-utils.mjs';

const target = resolve(defaultRoot(), 'src/generated/versions.json');
const pkg = JSON.parse(readFileSync(resolve(defaultRoot(), 'package.json'), 'utf8'));

const REPO = 'wmzy/haze-ui';
const SITE_ORIGIN = 'https://wmzy.github.io';
const SITE_BASE = '/haze-ui/';
const MAX_RELEASES = 30;
const FETCH_TIMEOUT_MS = 15_000;
const PROBE_TIMEOUT_MS = 10_000;
const API_ATTEMPTS = 3;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function fetchWithRetry(url, headers) {
  let lastError = new Error(`fetch failed: ${url}`);
  for (let attempt = 1; attempt <= API_ATTEMPTS; attempt += 1) {
    if (attempt > 1) await sleep(attempt * 1000);
    try {
      const res = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (res.status === 429 || res.status >= 500) {
        lastError = new Error(`HTTP ${res.status} for ${url}`);
        continue;
      }
      return res;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

async function fetchReleaseTags() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'haze-ui-docs',
  };
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetchWithRetry(
    `https://api.github.com/repos/${REPO}/releases?per_page=100`,
    headers
  );
  if (!res.ok) throw new Error(`GitHub Releases API responded ${res.status}`);
  const releases = await res.json();
  const tags = [];
  for (const release of releases) {
    if (release.draft) continue;
    if (!/^v\d+\.\d+\.\d+/.test(release.tag_name)) continue;
    if (!tags.includes(release.tag_name)) tags.push(release.tag_name);
  }
  return tags;
}

async function snapshotExists(tag) {
  try {
    const res = await fetch(`${SITE_ORIGIN}${SITE_BASE}v/${tag}/`, {
      method: 'HEAD',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    return res.status === 200;
  } catch {
    return false;
  }
}

function fallbackLatest() {
  try {
    const tag = execFileSync('git', ['describe', '--tags', '--abbrev=0'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (tag) return tag;
  } catch {
  }
  const version = String(pkg.version ?? '');
  return version && version !== '0.0.0-development'
    ? `v${version.replace(/^v/, '')}`
    : 'dev';
}

function fallbackManifest() {
  const latest = fallbackLatest();
  if (latest === 'dev') {
    return { latest, entries: [{ version: 'dev', url: `${SITE_BASE}dev/` }] };
  }
  return {
    latest,
    entries: [
      { version: latest, url: SITE_BASE },
      { version: 'dev', url: `${SITE_BASE}dev/` },
    ],
  };
}

async function buildManifest() {
  const tags = (await fetchReleaseTags()).slice(0, MAX_RELEASES);
  const [latest, ...older] = tags;
  if (latest == null) throw new Error('no versioned releases published');
  const probes = await Promise.all(older.map(snapshotExists));
  const archived = older.filter((_, index) => probes[index]);
  console.log(
    `generate-versions: latest ${latest}, ${archived.length}/${older.length} older releases archived live`
  );
  return {
    latest,
    entries: [
      { version: latest, url: SITE_BASE },
      ...archived.map((tag) => ({ version: tag, url: `${SITE_BASE}v/${tag}/` })),
      { version: 'dev', url: `${SITE_BASE}dev/` },
    ],
  };
}

async function main() {
  let manifest;
  try {
    manifest = await buildManifest();
  } catch (error) {
    const reason = error?.message ?? error;
    if (existsSync(target)) {
      console.warn(
        `generate-versions: releases unavailable (${reason}) — keeping existing src/generated/versions.json`
      );
      return;
    }
    manifest = fallbackManifest();
    console.warn(
      `generate-versions: releases unavailable (${reason}) — wrote fallback manifest (latest ${manifest.latest})`
    );
  }

  const next = `${JSON.stringify(manifest, null, 2)}\n`;
  let current = null;
  try {
    current = readFileSync(target, 'utf8');
  } catch {
  }
  if (current === next) {
    console.log('generate-versions: versions.json up to date');
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, next);
  console.log('generate-versions: versions.json written');
}

main().catch((error) => {
  console.warn(`generate-versions: unexpected failure — ${error?.message ?? error}`);
});
