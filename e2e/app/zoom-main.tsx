import { css } from '@linaria/core';
import { createRoot } from 'react-dom/client';

import { Button } from '../../src/lib/components/Button';
import { lightTheme } from '../../src/lib/tokens/colors';
import { motion } from '../../src/lib/tokens/motion';
import { spacing } from '../../src/lib/tokens/spacing';
import { typography } from '../../src/lib/tokens/typography';
import { remScale } from '../../src/lib/tokens/zoom';

const shell = css`
  min-height: 100vh;
  box-sizing: border-box;
  margin: 0;
  padding: 32px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 32px;
  font-family: var(--haze-font-sans);
  color: var(--haze-color-text);
`;

const island = css`
  border: 1px solid var(--haze-color-border);
  border-radius: var(--haze-radius-md);
  padding: var(--haze-space-4);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--haze-space-3);
  min-width: 240px;
`;

const islandTitle = css`
  margin: 0;
  font-size: var(--haze-text-lg);
  font-weight: var(--haze-weight-semibold);
`;

const probe = css`
  margin: 0;
  padding: var(--haze-space-4);
  font-size: var(--haze-text-base);
  border-radius: var(--haze-radius-lg);
  border: 1px solid var(--haze-color-border);
`;

function Island({ title, rem }: { title: string; rem: boolean }) {
  return (
    <section
      className={rem ? `${island} ${spacing} ${typography} ${remScale}` : island}
      data-zoom-region={rem ? 'rem' : 'baseline'}
    >
      <h2 className={islandTitle}>{title}</h2>
      <p className={probe} data-slot="zoom-probe">
        token-driven probe
      </p>
      <Button>Button</Button>
    </section>
  );
}

createRoot(document.getElementById('root')!).render(
  <div
    className={`${shell} ${lightTheme} ${spacing} ${typography} ${motion}`}
  >
    <Island title="px tokens (baseline)" rem={false} />
    <Island title="remScale preset" rem={true} />
  </div>
);
