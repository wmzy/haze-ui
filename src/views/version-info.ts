import versionJson from '@/generated/version.json';

export type DocsChannel = 'stable' | 'dev';

export type VersionInfo = {
  version: string;
  gitTag: string | null;
  commit: string | null;
  buildDate: string | null;
  channel: DocsChannel;
};

const raw = versionJson as Omit<VersionInfo, 'channel'> & {
  channel?: DocsChannel;
};

export const versionInfo: VersionInfo = {
  ...raw,
  channel: raw.channel ?? (raw.version === 'dev' ? 'dev' : 'stable'),
};

export const isDevDocs = versionInfo.channel === 'dev';

const REPO = 'wmzy/haze-ui';

export const releasesUrl = versionInfo.gitTag
  ? `https://github.com/${REPO}/releases/tag/${versionInfo.gitTag}`
  : `https://github.com/${REPO}/releases`;

export const sourceUrl = `https://github.com/${REPO}/tree/${
  versionInfo.gitTag ?? 'main'
}`;

export const stableDocsUrl = import.meta.env.BASE_URL.replace(/dev\/$/, '');

export const shortCommit = versionInfo.commit
  ? versionInfo.commit.slice(0, 7)
  : null;
