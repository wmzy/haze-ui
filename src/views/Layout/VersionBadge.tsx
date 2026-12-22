import type { MouseEventHandler } from 'react';

import { css } from '@linaria/core';
import { Link } from '@native-router/react';

import { isDevDocs, releasesUrl, versionInfo } from '@/views/version-info';

const badge = css`
  display: inline-flex;
  align-items: center;
  height: var(--haze-space-5);
  padding: 0 var(--haze-space-2);
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-full);
  font-family: var(--haze-font-mono);
  font-size: var(--haze-text-xs);
  color: var(--haze-color-text-secondary);
  text-decoration: none;
  white-space: nowrap;
  transition:
    color 0.15s,
    border-color 0.15s;

  &:hover {
    color: var(--haze-color-text);
    border-color: var(--haze-color-border-hover);
  }
`;

const devBadge = css`
  color: var(--haze-color-primary);
  border-color: var(--haze-color-primary-subtle);
  font-weight: var(--haze-weight-medium);

  &:hover {
    color: var(--haze-color-primary-hover);
    border-color: var(--haze-color-primary);
  }
`;

type VersionBadgeProps = {
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export default function VersionBadge({ onClick }: VersionBadgeProps) {
  if (isDevDocs) {
    return (
      <Link
        x-class={[badge, devBadge]}
        to='/changelog'
        onClick={onClick}
        title='Development build — docs for unreleased changes on main. Released docs live under /haze-ui/ and /haze-ui/v/{version}/.'
      >
        dev
      </Link>
    );
  }
  if (versionInfo.gitTag) {
    return (
      <a
        className={badge}
        href={releasesUrl}
        target='_blank'
        rel='noreferrer'
        title='Released docs are archived as read-only snapshots under /v/{version}/ — see Changelog'
      >
        {versionInfo.version}
      </a>
    );
  }
  return (
    <Link
      className={badge}
      to='/changelog'
      onClick={onClick}
      title='Released docs are archived as read-only snapshots under /v/{version}/ — see Changelog'
    >
      {versionInfo.version}
    </Link>
  );
}
