/* eslint-disable react-refresh/only-export-components --
   demo-app shared module: css snippets, style objects and helpers sit beside
   demo-only components; fast-refresh purity is irrelevant for the docs site
   (see utils/floating.tsx precedent) */
import type { CSSProperties, ReactNode } from 'react';

import { css } from '@linaria/core';

import { COMPONENT_TOKENS } from '@/lib';

import A11yNote from '../A11yNote';

import PropsTable from '../PropsTable';

import TokensTable from '../TokensTable';

import { intro, section } from '../styles';

export const noop = () => undefined;


type DemoPageProps = {
  title: string;
  description: ReactNode;
  children: ReactNode;
};

export function DemoPage({ title, description, children }: DemoPageProps) {
  return (
    <>
      <h1>{title}</h1>
      <p className={intro}>{description}</p>
      {children}
    </>
  );
}

type DemoSectionProps = {
  title: string;
  children: ReactNode;
};

export function DemoSection({ title, children }: DemoSectionProps) {
  return (
    <div className={section}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function PropsSection({ of }: { of: string }) {
  return (
    <DemoSection title='Props'>
      <PropsTable of={of} />
    </DemoSection>
  );
}

export function AccessibilitySection({ children }: { children: ReactNode }) {
  return (
    <DemoSection title='Accessibility'>
      <A11yNote>{children}</A11yNote>
    </DemoSection>
  );
}

export function CssVarsSection({ component }: { component: string }) {
  const tokens = COMPONENT_TOKENS[component];
  if (!tokens?.length) return null;
  return (
    <DemoSection title='CSS Variables'>
      <TokensTable tokens={tokens} />
    </DemoSection>
  );
}


export const hintStyle: CSSProperties = {
  fontSize: 'var(--haze-text-sm)',
  color: 'var(--haze-color-text-secondary)',
};

export const noteStyle: CSSProperties = { ...hintStyle, margin: '0 0 var(--haze-space-3)' };

export const flushNoteStyle: CSSProperties = { ...hintStyle, margin: 0 };

export const offsetNoteStyle: CSSProperties = { ...hintStyle, marginTop: 'var(--haze-space-2)' };

export const captionStyle: CSSProperties = {
  fontSize: 'var(--haze-text-xs)',
  color: 'var(--haze-color-text-muted)',
};

export const flushStyle: CSSProperties = { margin: 0 };

export const maxWidth320: CSSProperties = { maxWidth: 320 };
export const maxWidth360: CSSProperties = { maxWidth: 360 };
export const maxWidth400: CSSProperties = { maxWidth: 400 };
export const maxWidth420: CSSProperties = { maxWidth: 420 };
export const maxWidth480: CSSProperties = { maxWidth: 480 };
export const maxWidth640: CSSProperties = { maxWidth: 640 };

export const meterGroupStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--haze-space-3)',
  maxWidth: 400,
};

export function DemoIcon() {
  return (
    <svg viewBox='0 0 16 16' fill='none' aria-hidden='true'>
      <rect x='2' y='2' width='12' height='12' rx='3' stroke='currentColor' strokeWidth='1.5' />
    </svg>
  );
}

export function StrokeSvg() {
  return (
    <svg viewBox='0 0 24 24'>
      <path
        d='M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
      />
    </svg>
  );
}

export const dataTableMeta = css`
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);
`;

export const dataTableNote = css`
  max-width: 75ch;
  color: var(--haze-color-text-secondary);
  font-size: var(--haze-text-sm);
  line-height: var(--haze-leading-normal);

  code {
    font-family: var(--haze-font-mono);
    font-size: var(--haze-text-xs);
  }
`;

export const feedToolbar = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-3);
  flex-wrap: wrap;
  margin-bottom: var(--haze-space-3);
`;

export const feedMeta = css`
  color: var(--haze-color-text-muted);
  font-size: var(--haze-text-sm);
`;
