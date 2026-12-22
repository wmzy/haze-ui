import { css } from '@linaria/core';

import { useSiteLocale } from '@/views/i18n';
import { stableDocsUrl } from '@/views/version-info';

const banner = css`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: var(--haze-space-1);
  padding: var(--haze-space-2) var(--haze-space-4);
  border-bottom: 1px solid var(--haze-color-border);
  background: var(--haze-color-primary-subtle);
  color: var(--haze-color-text);
  font-family: var(--haze-font-sans);
  font-size: var(--haze-text-sm);
`;

const stableLink = css`
  color: var(--haze-color-primary);
  font-weight: var(--haze-weight-medium);
  text-decoration: underline;
  text-underline-offset: 2px;

  &:hover {
    color: var(--haze-color-primary-hover);
  }
`;

export default function DevDocsBanner() {
  const { t } = useSiteLocale();
  return (
    <div className={banner} role='note'>
      {t.chrome.devDocsBanner}{' '}
      <a className={stableLink} href={stableDocsUrl}>
        {t.chrome.devDocsBannerStableLink}
      </a>
    </div>
  );
}
