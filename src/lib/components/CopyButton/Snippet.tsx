import type { ComponentPropsWithoutRef, ReactNode, Ref } from 'react';

import { truncate } from '../../utils/truncate';

import CopyButton from './CopyButton';


import { content as contentClass, snippet } from './snippet-styles';

type SnippetClassNames = {
  root?: string;
  content?: string;
  copyButton?: string;
  icon?: string;
};

type SnippetOwnProps = {
  value: string;
  copiedTimeout?: number;
  copyLabel?: string;
  copiedLabel?: string;
  classNames?: SnippetClassNames;
};

type SnippetProps = SnippetOwnProps & {
  children?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
} & Omit<ComponentPropsWithoutRef<'div'>, keyof SnippetOwnProps | 'className' | 'children'>;

export default function Snippet({
  value,
  copiedTimeout,
  copyLabel,
  copiedLabel,
  classNames,
  className,
  children,
  ref,
  ...rest
}: SnippetProps) {
  return (
    <div
      ref={ref}
      data-slot="snippet"
      x-class={[snippet, className, classNames?.root]}
      {...rest}
    >
      <code
        data-slot="content"
        x-class={[truncate, contentClass, classNames?.content]}
      >
        {children ?? value}
      </code>
      <CopyButton
        value={value}
        copiedTimeout={copiedTimeout}
        copyLabel={copyLabel}
        copiedLabel={copiedLabel}
        size="sm"
        variant="ghost"
        classNames={{ root: classNames?.copyButton, icon: classNames?.icon }}
      />
    </div>
  );
}

export type { SnippetClassNames, SnippetProps };
